import { useState } from 'react';
import Modal from './Modal';
import type { T } from '@/lib/i18n';
import type { Entry, EntryType } from '@/lib/types';
import { todayISO } from '@/lib/storage';

interface EntryFormProps {
  open: boolean;
  onClose: () => void;
  t: T;
  customerId: string;
  editing: Entry | null;
  onSave: (type: EntryType, amount: number, date: string, note: string) => void;
}

export default function EntryForm({ open, onClose, t, customerId, editing, onSave }: EntryFormProps) {
  const [type, setType] = useState<EntryType>(editing?.type ?? 'udhaar');
  const [amount, setAmount] = useState(editing?.amount?.toString() ?? '');
  const [date, setDate] = useState(editing?.date ?? todayISO());
  const [note, setNote] = useState(editing?.note ?? '');

  const [seed, setSeed] = useState(editing?.id ?? customerId);
  const seedKey = `${editing?.id ?? ''}-${customerId}`;
  if (seed !== seedKey) {
    setSeed(seedKey);
    setType(editing?.type ?? 'udhaar');
    setAmount(editing?.amount?.toString() ?? '');
    setDate(editing?.date ?? todayISO());
    setNote(editing?.note ?? '');
  }

  const valid = (parseFloat(amount) || 0) > 0;

  return (
    <Modal open={open} onClose={onClose} title={editing ? t('edit') : t('addEntry')}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onSave(type, parseFloat(amount), date, note.trim());
          onClose();
        }}
        className="space-y-4"
      >
        <div className="grid grid-cols-2 gap-2">
          {(['udhaar', 'payment'] as EntryType[]).map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setType(v)}
              className={`min-h-[48px] rounded-xl font-semibold border-2 transition-colors ${
                type === v
                  ? v === 'udhaar'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-green-600 bg-green-50 text-green-800'
                  : 'border-emerald-200 text-emerald-900/60'
              }`}
            >
              {t(v)}
            </button>
          ))}
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('amount')}</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            inputMode="decimal"
            required
            className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('date')}</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('note')}</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            dir="auto"
            className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <button type="submit" disabled={!valid} className="w-full min-h-[48px] rounded-xl bg-emerald-600 text-white font-bold disabled:opacity-40">
          {t('save')}
        </button>
      </form>
    </Modal>
  );
}
