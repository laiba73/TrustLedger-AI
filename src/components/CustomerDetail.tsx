import { ArrowDownLeft, ArrowUpRight, Trash2, Plus, MessageCircle } from 'lucide-react';
import type { T } from '@/lib/i18n';
import { fmtMoney } from '@/lib/i18n';
import type { CustomerComputed } from '@/lib/risk';
import { RiskChip } from './RiskChip';

interface CustomerDetailProps {
  t: T;
  data: CustomerComputed;
  onAddEntry: () => void;
  onEditEntry: (entryId: string) => void;
  onDeleteEntry: (entryId: string) => void;
  onRemind: () => void;
}

export default function CustomerDetail({ t, data, onAddEntry, onEditEntry, onDeleteEntry, onRemind }: CustomerDetailProps) {
  const { customer, entries, risk } = data;
  const reasonKey = {
    settled: 'reasonSettled',
    ok: 'reasonOk',
    over30: 'reasonOver30',
    overLimit: 'reasonOverLimit',
    over14: 'reasonOver14',
    near80: 'reasonNear80',
  }[risk.reason];

  return (
    <div className="space-y-4">
      <div className="bg-emerald-800 text-white rounded-2xl p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold">{customer.name}</h2>
            <p className="text-emerald-100 text-sm mt-0.5">{customer.phone || '—'}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-emerald-100 uppercase tracking-wide">{t('balance')}</p>
            <p className="text-2xl font-bold mt-1">{fmtMoney(risk.balance)}</p>
          </div>
        </div>
        <div className="mt-4 bg-emerald-900/40 rounded-xl p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-emerald-100 uppercase tracking-wide">{t('risk')}</span>
            <RiskChip level={risk.level} t={t} />
          </div>
          <p className="text-sm text-emerald-50 mt-2">
            {t(reasonKey)}
            {risk.balance > 0 && (
              <> · {risk.days} {t('days')} {t('lastPayment').toLowerCase()} </>
            )}
            {customer.creditLimit > 0 && risk.balance > 0 && (
              <>· {risk.percentOfLimit}% {t('limitUsed')}</>
            )}
          </p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={onAddEntry}
          className="flex-1 min-h-[48px] flex items-center justify-center gap-2 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700"
        >
          <Plus className="w-5 h-5" /> {t('addEntry')}
        </button>
        <button
          onClick={onRemind}
          className="flex-1 min-h-[48px] flex items-center justify-center gap-2 bg-white border border-emerald-300 text-emerald-800 rounded-xl font-semibold hover:bg-emerald-50"
        >
          <MessageCircle className="w-5 h-5" /> {t('remind')}
        </button>
      </div>

      <div className="bg-white border border-emerald-100 rounded-2xl p-4">
        <h3 className="font-bold text-emerald-950 mb-3">{t('history')}</h3>
        {entries.length === 0 ? (
          <p className="text-sm text-emerald-900/50 text-center py-6">{t('noEntries')}</p>
        ) : (
          <ul className="divide-y divide-emerald-50">
            {entries.map((e) => {
              const isUdhaar = e.type === 'udhaar';
              return (
                <li key={e.id} className="flex items-center gap-3 py-3">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isUdhaar ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                    {isUdhaar ? <ArrowUpRight className="w-4.5 h-4.5" /> : <ArrowDownLeft className="w-4.5 h-4.5" />}
                  </div>
                  <button onClick={() => onEditEntry(e.id)} className="flex-1 min-w-0 text-left">
                    <p className="font-semibold text-emerald-950 text-sm">
                      {isUdhaar ? t('udhaar') : t('payment')} · {fmtMoney(e.amount)}
                    </p>
                    <p className="text-xs text-emerald-900/60 truncate">
                      {e.date}
                      {e.note ? ` · ${e.note}` : ''}
                    </p>
                  </button>
                  <button
                    onClick={() => onDeleteEntry(e.id)}
                    aria-label={t('delete')}
                    className="w-12 h-12 flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
