import { Users, IndianRupee, TrendingUp, Mic, ChevronRight, Lock } from 'lucide-react';
import type { T } from '@/lib/i18n';
import { fmtMoney } from '@/lib/i18n';
import type { CustomerComputed } from '@/lib/risk';
import { RiskChip } from './RiskChip';

interface HomeProps {
  t: T;
  all: CustomerComputed[];
  isPro: boolean;
  onOpenCustomer: (id: string) => void;
  onVoice: () => void;
  onExport: () => void;
}

export default function Home({ t, all, isPro, onOpenCustomer, onVoice, onExport }: HomeProps) {
  const totalOutstanding = all.reduce((s, c) => s + Math.max(0, c.risk.balance), 0);
  const activeDebtors = all.filter((c) => c.risk.balance > 0).length;

  const totalCredit = all.reduce((s, c) => {
    const credit = c.entries.filter((e) => e.type === 'udhaar').reduce((a, e) => a + e.amount, 0);
    return s + credit;
  }, 0);
  const totalPaid = all.reduce((s, c) => {
    const paid = c.entries.filter((e) => e.type === 'payment').reduce((a, e) => a + e.amount, 0);
    return s + paid;
  }, 0);
  const recovery = totalCredit > 0 ? Math.round((totalPaid / totalCredit) * 100) : 0;

  const topToRemind = [...all]
    .filter((c) => c.risk.balance > 0)
    .sort((a, b) => {
      const ro = { red: 0, yellow: 1, green: 2 } as const;
      if (ro[a.risk.level] !== ro[b.risk.level]) return ro[a.risk.level] - ro[b.risk.level];
      return b.risk.balance - a.risk.balance;
    })
    .slice(0, 3);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-emerald-800 text-white rounded-2xl p-4">
          <div className="flex items-center gap-2 text-emerald-100 text-xs font-medium uppercase tracking-wide">
            <IndianRupee className="w-4 h-4" /> {t('totalOutstanding')}
          </div>
          <div className="text-2xl font-bold mt-2">{fmtMoney(totalOutstanding)}</div>
        </div>
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-emerald-900/60 text-xs font-medium uppercase tracking-wide">
            <Users className="w-4 h-4" /> {t('activeDebtors')}
          </div>
          <div className="text-2xl font-bold text-emerald-950 mt-2">{activeDebtors}</div>
        </div>
      </div>

      <div className="bg-white border border-emerald-100 rounded-2xl p-4">
        <div className="flex items-center gap-2 text-emerald-900/60 text-xs font-medium uppercase tracking-wide mb-2">
          <TrendingUp className="w-4 h-4" /> {t('recoveryRating')}
        </div>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-3 rounded-full bg-emerald-100 overflow-hidden">
            <div
              className={`h-full rounded-full ${recovery >= 70 ? 'bg-emerald-600' : recovery >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, recovery)}%` }}
            />
          </div>
          <span className="text-xl font-bold text-emerald-950">{recovery}%</span>
        </div>
        <p className="text-xs text-emerald-900/50 mt-2">
          {totalPaid.toLocaleString('en-PK')} / {totalCredit.toLocaleString('en-PK')}
        </p>
      </div>

      <button
        onClick={onVoice}
        className="w-full flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-2xl py-5 font-bold text-lg transition-colors"
      >
        <Mic className="w-7 h-7" />
        {t('voiceEntry')}
      </button>

      <div className="bg-white border border-emerald-100 rounded-2xl p-4">
        <h3 className="font-bold text-emerald-950 mb-3">{t('topReminders')}</h3>
        {topToRemind.length === 0 ? (
          <p className="text-sm text-emerald-900/50 py-4 text-center">{t('noDebtors')}</p>
        ) : (
          <ul className="divide-y divide-emerald-50">
            {topToRemind.map((c) => (
              <li key={c.customer.id}>
                <button
                  onClick={() => onOpenCustomer(c.customer.id)}
                  className="w-full flex items-center justify-between py-3 px-1 text-left min-h-[48px] hover:bg-emerald-50/50 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-emerald-950 truncate">{c.customer.name}</p>
                    <p className="text-xs text-emerald-900/60">
                      {fmtMoney(c.risk.balance)} · {c.risk.days} {t('days')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <RiskChip level={c.risk.level} t={t} />
                    <ChevronRight className="w-4 h-4 text-emerald-900/30" />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        onClick={onExport}
        className="w-full flex items-center justify-between bg-white border border-emerald-100 rounded-2xl px-4 py-4 font-semibold text-emerald-900"
      >
        <span className="flex items-center gap-2">
          {t('exportReport')}
          {!isPro && (
            <span className="inline-flex items-center gap-1 text-xs bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
              <Lock className="w-3 h-3" /> {t('proOnly')}
            </span>
          )}
        </span>
        <ChevronRight className="w-5 h-5 text-emerald-900/30" />
      </button>
    </div>
  );
}
