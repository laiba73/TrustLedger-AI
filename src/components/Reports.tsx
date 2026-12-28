import { Download, Lock, MessageCircle, Printer } from 'lucide-react';
import type { T } from '@/lib/i18n';
import { fmtMoney } from '@/lib/i18n';
import type { CustomerComputed } from '@/lib/risk';
import { RiskChip } from './RiskChip';
import { openExternal } from '@/lib/platform';
import { waLink, buildReminder } from '@/lib/reminders';

interface ReportsProps {
  t: T;
  all: CustomerComputed[];
  isPro: boolean;
  onExportCsv: () => void;
  onExportPdf: () => void;
}

export default function Reports({ t, all, isPro, onExportCsv, onExportPdf }: ReportsProps) {
  const debtors = all.filter((c) => c.risk.balance > 0);
  const overdue = debtors.filter((c) => c.risk.days > 30).reduce((s, c) => s + c.risk.balance, 0);
  const totalOutstanding = debtors.reduce((s, c) => s + c.risk.balance, 0);

  const priority = [...debtors].sort((a, b) => {
    const ro = { red: 0, yellow: 1, green: 2 } as const;
    if (ro[a.risk.level] !== ro[b.risk.level]) return ro[a.risk.level] - ro[b.risk.level];
    return b.risk.balance - a.risk.balance;
  });

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <p className="text-xs text-emerald-900/60 uppercase tracking-wide">{t('totalOutstanding')}</p>
          <p className="text-xl font-bold text-emerald-950 mt-1">{fmtMoney(totalOutstanding)}</p>
        </div>
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <p className="text-xs text-emerald-900/60 uppercase tracking-wide">{t('overdueAmount')}</p>
          <p className="text-xl font-bold text-red-700 mt-1">{fmtMoney(isPro ? overdue : 0)}</p>
          {!isPro && (
            <p className="text-[11px] text-amber-700 font-semibold mt-1 flex items-center gap-1">
              <Lock className="w-3 h-3" /> {t('proOnly')}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white border border-emerald-100 rounded-2xl p-4 space-y-2">
        <button
          onClick={onExportCsv}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white font-semibold"
        >
          {isPro ? <Download className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          {t('csvExport')} {!isPro && `— ${t('proOnly')}`}
        </button>
        <button
          onClick={onExportPdf}
          className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-emerald-300 text-emerald-800 font-semibold"
        >
          {isPro ? <Printer className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
          {t('pdfExport')} {!isPro && `— ${t('proOnly')}`}
        </button>
        <p className="text-xs text-emerald-900/50">{t('pdfNote')}</p>
      </div>

      {isPro && (
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <h3 className="font-bold text-emerald-950 mb-1">{t('priorityList')}</h3>
          <p className="text-xs text-emerald-900/60 mb-3">{t('proFeaturesPriority')}</p>
          {priority.length === 0 ? (
            <p className="text-sm text-emerald-900/50 text-center py-4">{t('noDebtors')}</p>
          ) : (
            <ul className="divide-y divide-emerald-50">
              {priority.map((c) => {
                const msg = buildReminder({
                  tone: 'friendly',
                  shopName: 'hamara dukán',
                  customerName: c.customer.name,
                  balance: c.risk.balance,
                  days: c.risk.days,
                });
                return (
                  <li key={c.customer.id} className="flex items-center justify-between gap-2 py-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-emerald-950 truncate">{c.customer.name}</p>
                      <p className="text-xs text-emerald-900/60">
                        {fmtMoney(c.risk.balance)} · {c.risk.days} {t('days')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <RiskChip level={c.risk.level} t={t} />
                      <button
                        onClick={() => openExternal(waLink(c.customer.phone, msg))}
                        className="w-12 h-12 flex items-center justify-center rounded-lg bg-green-600 text-white"
                        aria-label="WhatsApp"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
