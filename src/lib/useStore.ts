import { useCallback, useEffect, useState } from 'react';
import { load, save, uid } from './storage';
import type { Customer, Entry, Lang, Plan } from './types';

const K_CUSTOMERS = 'customers';
const K_ENTRIES = 'entries';
const K_PLAN = 'plan';
const K_LANG = 'lang';
const K_SHOP_NAME = 'shopName';

export function useCustomers() {
  const [customers, setCustomers] = useState<Customer[]>(() => load<Customer[]>(K_CUSTOMERS, []));
  const [persistError, setPersistError] = useState(false);

  useEffect(() => {
    const ok = save(K_CUSTOMERS, customers);
    setPersistError(!ok);
  }, [customers]);

  const addCustomer = useCallback((name: string, phone: string, creditLimit: number) => {
    const c: Customer = { id: uid(), name, phone, creditLimit, createdAt: new Date().toISOString() };
    setCustomers((prev) => [...prev, c]);
    return c;
  }, []);

  const updateCustomer = useCallback((id: string, name: string, phone: string, creditLimit: number) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, name, phone, creditLimit } : c)));
  }, []);

  const deleteCustomer = useCallback((id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { customers, addCustomer, updateCustomer, deleteCustomer, persistError };
}

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>(() => load<Entry[]>(K_ENTRIES, []));

  useEffect(() => {
    save(K_ENTRIES, entries);
  }, [entries]);

  const addEntry = useCallback((customerId: string, type: Entry['type'], amount: number, date: string, note: string) => {
    const e: Entry = { id: uid(), customerId, type, amount, date, note, createdAt: new Date().toISOString() };
    setEntries((prev) => [...prev, e]);
  }, []);

  const updateEntry = useCallback((id: string, type: Entry['type'], amount: number, date: string, note: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, type, amount, date, note } : e)));
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const addMany = useCallback((newEntries: Entry[]) => setEntries((prev) => [...prev, ...newEntries]), []);
  const removeForCustomer = useCallback((customerId: string) => {
    setEntries((prev) => prev.filter((e) => e.customerId !== customerId));
  }, []);
  const clearAll = useCallback(() => setEntries([]), []);

  return { entries, addEntry, updateEntry, deleteEntry, addMany, removeForCustomer, clearAll };
}

export function usePlan() {
  // Old saves store 'pro' for the paid tier; treat it as the Pro plan.
  const [plan, setPlan] = useState<Plan>(() => load<Plan>(K_PLAN, 'free'));
  useEffect(() => {
    save(K_PLAN, plan);
  }, [plan]);
  const upgradeDemo = useCallback((p: Plan = 'pro') => setPlan(p), []);
  const downgrade = useCallback(() => setPlan('free'), []);
  return { plan, isPro: plan !== 'free', isBusiness: plan === 'business', upgradeDemo, downgrade };
}

export function useShopName() {
  const [shopName, setShopName] = useState<string>(() => load<string>(K_SHOP_NAME, ''));
  useEffect(() => {
    save(K_SHOP_NAME, shopName);
  }, [shopName]);
  return { shopName, setShopName };
}

export function useLang() {
  const [lang, setLang] = useState<Lang>(() => load<Lang>(K_LANG, 'en'));
  useEffect(() => {
    save(K_LANG, lang);
  }, [lang]);
  const toggle = useCallback(() => setLang((l) => (l === 'en' ? 'ur' : 'en')), []);
  return { lang, setLang, toggle };
}

export function makeSampleData(): { customers: Customer[]; entries: Entry[] } {
  const now = new Date();
  const iso = (daysAgo: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    const m = `${d.getMonth() + 1}`.padStart(2, '0');
    const day = `${d.getDate()}`.padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  };

  const mk = (name: string, phone: string, limit: number, id: string): Customer => ({
    id, name, phone, creditLimit: limit, createdAt: new Date().toISOString(),
  });

  const customers: Customer[] = [
    mk('Ali Raza', '03001234567', 5000, 's1'),
    mk('Fatima Noor', '0321 9876543', 10000, 's2'),
    mk('Bilal Ahmed', '0345-1122334', 3000, 's3'),
    mk('Ayesha Khan', '0333 4455667', 8000, 's4'),
    mk('Usman Tariq', '0311 7788990', 6000, 's5'),
    mk('Zainab Bibi', '0308 5566778', 4000, 's6'),
  ];

  const e = (customerId: string, type: Entry['type'], amount: number, daysAgo: number, note: string): Entry => ({
    id: uid(), customerId, type, amount, date: iso(daysAgo), note, createdAt: new Date().toISOString(),
  });

  const entries: Entry[] = [
    // Ali: green — small recent udhaar, paid recently
    e('s1', 'udhaar', 800, 5, 'Cooking oil 2L'),
    e('s1', 'payment', 300, 3, ''),
    // Fatima: yellow — 80% of limit used
    e('s2', 'udhaar', 6000, 20, 'Groceries'),
    e('s2', 'payment', 2000, 10, ''),
    // Bilal: red — no payment 40+ days, balance over half
    e('s3', 'udhaar', 2500, 45, 'Tea & sugar'),
    // Ayesha: green — cleared
    e('s4', 'udhaar', 4000, 30, 'Flour 10kg'),
    e('s4', 'payment', 4000, 12, ''),
    // Usman: yellow — 18 days no payment
    e('s5', 'udhaar', 3500, 18, 'Rice & dal'),
    // Zainab: red — over limit
    e('s6', 'udhaar', 5200, 8, 'Monthly ration'),
    e('s6', 'payment', 500, 6, ''),
  ];

  return { customers, entries };
}
