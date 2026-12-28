import { useState } from 'react';
import Modal from './Modal';
import type { T } from '@/lib/i18n';
import type { RiskLevel } from '@/lib/types';
import { buildReminder, tonesForRisk, waLink } from '@/lib/reminders';
import { openExternal } from '@/lib/platform';

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  t: T;
  name: string;
  phone: string;
  balance: number;
  days: number;
  risk: RiskLevel;
  shopName?: string;
}

export default function ReminderModal({ open, onClose, t, name, phone, balance, days, risk, shopName = '' }: ReminderModalProps) {
  const tones = tonesForRisk(risk);
  const [tone, setTone] = useState(tones[0].key);

  // re-seed tone per customer
  const [seedName, setSeedName] = useState(name);
  if (seedName !== name) {
    setSeedName(name);
    setTone(tones[0].key);
  }

  const msg = buildReminder({ tone, shopName: shopName.trim() || 'hamara dukán', customerName: name, balance, days });
  const [edited, setEdited] = useState<string | null>(null);
  const [seedMsg, setSeedMsg] = useState('');
  const computed = buildReminder({ tone, shopName: shopName.trim() || 'hamara dukán', customerName: name, balance, days });
  if (seedMsg !== computed) {
    setSeedMsg(computed);
    setEdited(null);
  }
  const message = edited ?? computed;

  return (
    <Modal open={open} onClose={onClose} title={t('remind')}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {tones.map((tn) => (
            <button
              key={tn.key}
              onClick={() => setTone(tn.key)}
              className={`min-h-[48px] rounded-xl font-semibold border-2 ${
                tone === tn.key ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-emerald-200 text-emerald-900/60'
              }`}
            >
              {t(tn.labelKey)}
            </button>
          ))}
        </div>
        <div>
          <label className="block text-sm font-medium text-emerald-900 mb-1">{t('reminderMsg')}</label>
          <textarea
            value={message}
            onChange={(e) => setEdited(e.target.value)}
            rows={6}
            dir="auto"
            className="w-full p-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
          />
        </div>
        <button
          onClick={() => openExternal(waLink(phone, message))}
          className="w-full min-h-[48px] rounded-xl bg-green-600 text-white font-bold"
        >
          {t('sendWhatsApp')}
        </button>
        {phone && <p className="text-xs text-emerald-900/50 text-center">{phone}</p>}
      </div>
    </Modal>
  );
}
