import type { Customer, Entry, RiskResult } from './types';

const DAY_MS = 24 * 60 * 60 * 1000;

export function customerEntries(entries: Entry[], customerId: string): Entry[] {
  return entries
    .filter((e) => e.customerId === customerId)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function balanceOf(entries: Entry[]): number {
  return entries.reduce((sum, e) => sum + (e.type === 'udhaar' ? e.amount : -e.amount), 0);
}

export function computeRisk(customer: Customer, entries: Entry[]): RiskResult {
  const mine = customerEntries(entries, customer.id);
  const balance = balanceOf(mine);

  if (balance <= 0) {
    return { level: 'green', reason: 'settled', days: 0, percentOfLimit: null, balance };
  }

  const dates = mine.map((e) => new Date(e.date + 'T00:00:00').getTime());
  const today = new Date();
  const todayTs = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

  // Days = since last payment, or since the current debt began if no payment.
  let anchor: number;
  const lastPayment = Math.max(
    ...mine.filter((e) => e.type === 'payment').map((e) => new Date(e.date + 'T00:00:00').getTime()),
    -Infinity
  );
  if (lastPayment !== -Infinity) {
    anchor = lastPayment;
  } else {
    // current debt began: earliest udhaar entry
    const udhaarDates = mine.filter((e) => e.type === 'udhaar').map((e) => new Date(e.date + 'T00:00:00').getTime());
    anchor = udhaarDates.length ? Math.min(...udhaarDates) : todayTs;
  }
  const days = Math.max(0, Math.floor((todayTs - anchor) / DAY_MS));

  const limit = customer.creditLimit;
  const percentOfLimit = limit > 0 ? Math.round((balance / limit) * 100) : null;

  let level: RiskResult['level'];
  let reason: RiskResult['reason'];

  if (days > 30) {
    level = 'red';
    reason = 'over30';
  } else if (limit > 0 && balance > limit) {
    level = 'red';
    reason = 'overLimit';
  } else if (days > 14) {
    level = 'yellow';
    reason = 'over14';
  } else if (limit > 0 && balance >= 0.8 * limit) {
    level = 'yellow';
    reason = 'near80';
  } else {
    level = 'green';
    reason = 'ok';
  }

  return { level, reason, days, percentOfLimit, balance };
}

export interface CustomerComputed {
  customer: Customer;
  entries: Entry[];
  risk: RiskResult;
}

export function computeAll(customers: Customer[], entries: Entry[]): CustomerComputed[] {
  return customers.map((customer) => {
    const mine = customerEntries(entries, customer.id);
    return { customer, entries: mine, risk: computeRisk(customer, entries) };
  });
}

export const RISK_ORDER: Record<string, number> = { red: 0, yellow: 1, green: 2 };
