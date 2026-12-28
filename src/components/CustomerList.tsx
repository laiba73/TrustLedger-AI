import { useMemo, useState } from 'react';
import { Search, UserPlus, Pencil, Trash2, Plus, Phone, ChevronRight } from 'lucide-react';
import type { T } from '@/lib/i18n';
import { fmtMoney } from '@/lib/i18n';
import type { CustomerComputed } from '@/lib/risk';
import { RiskChip } from './RiskChip';

interface CustomerListProps {
  t: T;
  all: CustomerComputed[];
  onOpen: (id: string) => void;
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onAddEntry: (id: string) => void;
  onLoadSample: () => void;
}

export default function CustomerList({ t, all, onOpen, onAdd, onEdit, onDelete, onAddEntry, onLoadSample }: CustomerListProps) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return all;
    return all.filter(
      (c) => c.customer.name.toLowerCase().includes(needle) || c.customer.phone.replace(/\D/g, '').includes(needle.replace(/\D/g, ''))
    );
  }, [all, q]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-emerald-900/40" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('search')}
            dir="auto"
            className="w-full pl-10 pr-4 h-12 rounded-xl border border-emerald-200 bg-white text-emerald-950 placeholder:text-emerald-900/40 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          onClick={onAdd}
          aria-label={t('addCustomer')}
          className="w-12 h-12 flex items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800"
        >
          <UserPlus className="w-5 h-5" />
        </button>
      </div>

      {all.length === 0 ? (
        <div className="bg-white border border-emerald-100 rounded-2xl p-8 text-center">
          <p className="font-semibold text-emerald-950">{t('noCustomers')}</p>
          <p className="text-sm text-emerald-900/60 mt-1 mb-4">{t('noCustomersHint')}</p>
          <div className="flex flex-col gap-2 items-center">
            <button onClick={onAdd} className="min-h-[48px] px-6 rounded-xl bg-emerald-600 text-white font-semibold">
              {t('addCustomer')}
            </button>
            <button onClick={onLoadSample} className="min-h-[48px] px-6 rounded-xl border border-emerald-300 text-emerald-800 font-medium text-sm">
              {t('loadSampleData')}
            </button>
          </div>
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((c) => (
            <li key={c.customer.id} className="bg-white border border-emerald-100 rounded-2xl overflow-hidden">
              <button onClick={() => onOpen(c.customer.id)} className="w-full text-left px-4 pt-4 pb-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-emerald-950 truncate">{c.customer.name}</p>
                  <p className="text-xs text-emerald-900/60 flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3" /> {c.customer.phone || '—'}
                  </p>
                  <p className="text-lg font-bold text-emerald-800 mt-2">{fmtMoney(c.risk.balance)}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <RiskChip level={c.risk.level} t={t} />
                  <span className="text-[11px] text-emerald-900/50">
                    {c.customer.creditLimit > 0 ? `${Math.round(c.risk.percentOfLimit ?? 0)}% ${t('limitUsed')}` : ''}
                  </span>
                </div>
              </button>
              <div className="flex items-center justify-end gap-1 px-2 pb-2">
                <button
                  onClick={() => onAddEntry(c.customer.id)}
                  aria-label={t('addEntry')}
                  className="w-12 h-12 flex items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50"
                >
                  <Plus className="w-5 h-5" />
                </button>
                <button
                  onClick={() => onEdit(c.customer.id)}
                  aria-label={t('edit')}
                  className="w-12 h-12 flex items-center justify-center rounded-lg text-emerald-700 hover:bg-emerald-50"
                >
                  <Pencil className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={() => onDelete(c.customer.id)}
                  aria-label={t('delete')}
                  className="w-12 h-12 flex items-center justify-center rounded-lg text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
                <button onClick={() => onOpen(c.customer.id)} aria-label="" className="w-12 h-12 flex items-center justify-center rounded-lg text-emerald-900/30">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </li>
          ))}
          {filtered.length === 0 && (
            <li className="text-center text-sm text-emerald-900/50 py-6">{t('noCustomers')}</li>
          )}
        </ul>
      )}
    </div>
  );
}
