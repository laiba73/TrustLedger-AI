import { describe, expect, it } from 'vitest';
import { buildReminder, toWaNumber, tonesForRisk, waLink } from '@/lib/reminders';

describe('tonesForRisk', () => {
  it('orders the suggested tone by risk level', () => {
    expect(tonesForRisk('red').map((t) => t.key)).toEqual(['firm', 'formal', 'friendly']);
    expect(tonesForRisk('yellow').map((t) => t.key)).toEqual(['formal', 'firm', 'friendly']);
    expect(tonesForRisk('green').map((t) => t.key)).toEqual(['friendly', 'formal', 'firm']);
  });
});

describe('buildReminder', () => {
  const base = { shopName: 'Al-Madina Store', customerName: 'Ali Raza', balance: 1200, days: 17 };

  it('friendly uses the first name and a single "Rs" prefix', () => {
    const msg = buildReminder({ ...base, tone: 'friendly' });
    expect(msg).toContain('Assalam-o-Alaikum Ali!');
    expect(msg).toContain('Rs 1,200');
    expect(msg).not.toContain('Rs Rs');
    expect(msg).toContain('Al-Madina Store');
  });

  it('firm includes the days outstanding and a single "Rs" prefix', () => {
    const msg = buildReminder({ ...base, tone: 'firm' });
    expect(msg).toContain('for 17 days');
    expect(msg).toContain('Rs 1,200');
    expect(msg).not.toContain('Rs Rs');
  });

  it('formal uses the full name and a single "Rs" prefix', () => {
    const msg = buildReminder({ ...base, tone: 'formal' });
    expect(msg).toContain('Dear Ali Raza,');
    expect(msg).toContain('Rs 1,200');
    expect(msg).not.toContain('Rs Rs');
  });
});

describe('toWaNumber', () => {
  it.each([
    ['03001234567', '923001234567'],
    ['0321 9876543', '923219876543'],
    ['0345-1122334', '923451122334'],
    ['923001234567', '923001234567'],
    ['+92 300 1234567', '923001234567'],
    ['', null],
    ['12345', null],
  ])('%j -> %j', (input, expected) => {
    expect(toWaNumber(input)).toBe(expected);
  });
});

describe('waLink', () => {
  it('builds a wa.me link with an encoded message', () => {
    expect(waLink('03001234567', 'Rs 500 due')).toBe('https://wa.me/923001234567?text=Rs%20500%20due');
  });

  it('omits the number when the phone cannot be normalised', () => {
    expect(waLink('123', 'hello')).toBe('https://wa.me/?text=hello');
  });
});
