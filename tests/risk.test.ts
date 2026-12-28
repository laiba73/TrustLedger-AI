import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { balanceOf, computeAll, computeRisk, customerEntries } from '@/lib/risk';
import type { Customer, Entry } from '@/lib/types';

const NOW = new Date(2026, 2, 1, 12, 0, 0); // 1 March 2026, local noon

function dateAgo(days: number): string {
  const d = new Date(NOW);
  d.setDate(d.getDate() - days);
  const m = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

let seq = 0;
function cust(over: Partial<Customer> = {}): Customer {
  return {
    id: 'c1',
    name: 'Ali Raza',
    phone: '03001234567',
    creditLimit: 1000,
    createdAt: '2026-01-01T00:00:00.000Z',
    ...over,
  };
}

function entry(type: Entry['type'], amount: number, daysAgo: number, customerId = 'c1'): Entry {
  seq += 1;
  return {
    id: `e${seq}`,
    customerId,
    type,
    amount,
    date: dateAgo(daysAgo),
    note: '',
    createdAt: `${dateAgo(daysAgo)}T00:00:00.000Z`,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('balanceOf', () => {
  it('adds udhaar and subtracts payments', () => {
    expect(balanceOf([entry('udhaar', 800, 5), entry('payment', 300, 3)])).toBe(500);
  });

  it('is zero with no entries', () => {
    expect(balanceOf([])).toBe(0);
  });
});

describe('customerEntries', () => {
  it('keeps only that customer and sorts newest first', () => {
    const a = entry('udhaar', 100, 10, 'c1');
    const b = entry('payment', 50, 2, 'c1');
    const other = entry('udhaar', 999, 1, 'c2');
    const result = customerEntries([a, other, b], 'c1');
    expect(result.map((e) => e.id)).toEqual([b.id, a.id]);
  });
});

describe('computeRisk — settled', () => {
  it('returns green/settled when balance is zero after full payment', () => {
    const r = computeRisk(cust(), [entry('udhaar', 4000, 30), entry('payment', 4000, 12)]);
    expect(r).toMatchObject({ level: 'green', reason: 'settled', balance: 0, days: 0, percentOfLimit: null });
  });

  it('treats overpayment and no entries as settled', () => {
    expect(computeRisk(cust(), [entry('udhaar', 100, 5), entry('payment', 150, 1)]).reason).toBe('settled');
    expect(computeRisk(cust(), []).reason).toBe('settled');
  });
});

describe('computeRisk — day thresholds', () => {
  it('is green/ok at exactly 14 days without payment', () => {
    const r = computeRisk(cust(), [entry('udhaar', 500, 14)]);
    expect(r).toMatchObject({ level: 'green', reason: 'ok', days: 14, percentOfLimit: 50 });
  });

  it('is yellow/over14 at 15 days', () => {
    const r = computeRisk(cust(), [entry('udhaar', 500, 15)]);
    expect(r).toMatchObject({ level: 'yellow', reason: 'over14', days: 15 });
  });

  it('is yellow/over14 (not over30) at exactly 30 days', () => {
    const r = computeRisk(cust(), [entry('udhaar', 500, 30)]);
    expect(r).toMatchObject({ level: 'yellow', reason: 'over14', days: 30 });
  });

  it('is red/over30 at 31 days', () => {
    const r = computeRisk(cust(), [entry('udhaar', 500, 31)]);
    expect(r).toMatchObject({ level: 'red', reason: 'over30', days: 31 });
  });
});

describe('computeRisk — credit limit thresholds', () => {
  it('flags balance above the limit as red/overLimit', () => {
    const r = computeRisk(cust({ creditLimit: 4000 }), [entry('udhaar', 5200, 8), entry('payment', 500, 6)]);
    expect(r).toMatchObject({ level: 'red', reason: 'overLimit', balance: 4700, percentOfLimit: 118, days: 6 });
  });

  it('does not flag balance equal to the limit as over limit; 100% is yellow/near80', () => {
    const r = computeRisk(cust({ creditLimit: 1000 }), [entry('udhaar', 1000, 3)]);
    expect(r).toMatchObject({ level: 'yellow', reason: 'near80', percentOfLimit: 100 });
  });

  it('flags exactly 80% of limit as yellow/near80 and just below as green/ok', () => {
    const at80 = computeRisk(cust({ creditLimit: 1000 }), [entry('udhaar', 800, 3)]);
    expect(at80).toMatchObject({ level: 'yellow', reason: 'near80', percentOfLimit: 80 });
    const below = computeRisk(cust({ creditLimit: 1000 }), [entry('udhaar', 799, 3)]);
    expect(below).toMatchObject({ level: 'green', reason: 'ok', percentOfLimit: 80 });
  });

  it('ignores limit rules when creditLimit is 0', () => {
    const r = computeRisk(cust({ creditLimit: 0 }), [entry('udhaar', 50000, 2)]);
    expect(r).toMatchObject({ level: 'green', reason: 'ok', percentOfLimit: null });
  });

  it('gives over30 priority over overLimit when both apply', () => {
    const r = computeRisk(cust({ creditLimit: 100 }), [entry('udhaar', 500, 40)]);
    expect(r).toMatchObject({ level: 'red', reason: 'over30' });
  });
});

describe('computeRisk — day anchor', () => {
  it('counts days from the last payment when a payment exists', () => {
    const r = computeRisk(cust({ creditLimit: 1000 }), [entry('udhaar', 1000, 40), entry('payment', 100, 5)]);
    expect(r).toMatchObject({ balance: 900, days: 5, level: 'yellow', reason: 'near80', percentOfLimit: 90 });
  });

  it('counts days from the earliest udhaar when there is no payment', () => {
    const r = computeRisk(cust(), [entry('udhaar', 500, 10), entry('udhaar', 100, 40)]);
    expect(r).toMatchObject({ balance: 600, days: 40, level: 'red', reason: 'over30' });
  });

  it('rounds percentOfLimit to the nearest integer', () => {
    const r = computeRisk(cust({ creditLimit: 300 }), [entry('udhaar', 100, 2)]);
    expect(r.percentOfLimit).toBe(33);
  });
});

describe('computeAll', () => {
  it('computes one row per customer with entries and risk', () => {
    const customers = [cust({ id: 'c1' }), cust({ id: 'c2', name: 'Fatima Noor', creditLimit: 10000 })];
    const entries = [entry('udhaar', 6000, 20, 'c2'), entry('payment', 2000, 10, 'c2'), entry('udhaar', 800, 5, 'c1')];
    const all = computeAll(customers, entries);
    expect(all).toHaveLength(2);
    expect(all[0].risk).toMatchObject({ balance: 800, level: 'yellow', reason: 'near80' });
    expect(all[1].risk).toMatchObject({ balance: 4000, level: 'green', reason: 'ok', days: 10 });
    expect(all[1].entries).toHaveLength(2);
  });
});
