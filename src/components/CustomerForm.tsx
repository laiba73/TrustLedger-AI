import { useState } from 'react';
import Modal from './Modal';
import type { T } from '@/lib/i18n';
import type { Customer } from '@/lib/types';

interface CustomerFormProps {
  open: boolean;
  onClose: () => void;
  t: T;
  editing: Customer | null;
  onSave: (name: string, phone: string, creditLimit: number) => void;
}

export default function CustomerForm({ open, onClose, t, editing, onSave }: CustomerFormProps) {
  const [name, setName] = useState(editing?.name ?? '');
  const [phone, setPhone] = useState(editing?.phone ?? '');
  const [limit, setLimit] = useState(editing?.creditLimit?.toString() ?? '');

  // re-seed when a different customer opens
  const [seedId, setSeedId] = useState(editing?.id ?? null);
  if ((editing?.id ?? null) !== seedId) {
    setSeedId(editing?.id ?? null);
    setName(editing?.name ?? '');
    setPhone(editing?.phone ?? '');
    setLimit(editing?.creditLimit?.toString() ?? '');
  }

  const valid = name.trim().length > 0;

  return (
    <Modal open={open} onClose={onClose} title={editing ? t('editCustomer') : t('addCustomer')}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          onSave(name.trim(), phone.trim(), parseFloat(limit) || 0);
          onClose();
        }}
        className="space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('name')}</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            dir="auto"
            className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('phone')}</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            placeholder="03XX XXXXXXX"
            className="w-full h-12 px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('creditLimit')}</label>
          <input
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            inputMode="numeric"
            placeholder="0"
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
