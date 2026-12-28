import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildCsv, buildStatementHtml } from '@/lib/exports';
import { computeAll } from '@/lib/risk';
import type { Customer, Entry } from '@/lib/types';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 1, 28, 12, 0, 0)); // 28 Feb 2026, local noon
});

afterEach(() => {
  vi.useRealTimers();
});

const customers: Customer[] = [
  { id: 'c1', name: 'Ali Raza', phone: '03001234567', creditLimit: 5000, createdAt: '2026-01-01T00:00:00.000Z' },
  { id: 'c2', name: 'Fatima, "Noor"', phone: '0321 9876543', creditLimit: 10000, createdAt: '2026-01-01T00:00:00.000Z' },
];

const entries: Entry[] = [
  { id: 'e1', customerId: 'c1', type: 'udhaar', amount: 800.4, date: '2026-02-20', note: '', createdAt: '2026-02-20T00:00:00.000Z' },
  { id: 'e2', customerId: 'c1', type: 'payment', amount: 300, date: '2026-02-25', note: '', createdAt: '2026-02-25T00:00:00.000Z' },
  { id: 'e3', customerId: 'c2', type: 'udhaar', amount: 6000, date: '2026-02-10', note: '', createdAt: '2026-02-10T00:00:00.000Z' },
];

describe('buildCsv', () => {
  it('writes a UTF-8 BOM, the expected header and one row per customer', () => {
    const csv = buildCsv(computeAll(customers, entries));
    const lines = csv.split('\r\n');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(lines[0]).toBe('\uFEFFCustomer Name,Phone,Total Credit Amount,Risk Status,Last Updated Date');
    expect(lines).toHaveLength(3);
    expect(lines[1]).toBe('Ali Raza,03001234567,500,Safe,2026-02-25');
    expect(lines[2].startsWith('"Fatima, ""Noor""",0321 9876543,6000,')).toBe(true);
  });
});

describe('buildStatementHtml', () => {
  it('escapes HTML in customer names and totals outstanding balances', () => {
    const html = buildStatementHtml(computeAll(customers, entries), 'en', '<My Shop>');
    expect(html).toContain('&lt;My Shop&gt; — Credit Statement');
    expect(html).toContain('<td>Fatima, "Noor"</td>');
    expect(html).toContain('Rs 6,500');
    expect(html).toContain('Rs 6,800');
  });

  it('falls back to the app name when no shop name is set', () => {
    const html = buildStatementHtml(computeAll(customers, entries), 'en', '  ');
    expect(html).toContain('<h1>TrustLedger AI — Credit Statement</h1>');
  });
});
