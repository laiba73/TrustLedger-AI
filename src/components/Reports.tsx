import { useState } from 'react';
import { Download, Lock, MessageCircle, Printer, FileJson, Building2 } from 'lucide-react';
import type { T } from '@/lib/i18n';
import { fmtMoney } from '@/lib/i18n';
import type { CustomerComputed } from '@/lib/risk';
import type { Plan } from '@/lib/types';
import { RiskChip } from './RiskChip';
import { openExternal } from '@/lib/platform';
import { waLink, buildReminder } from '@/lib/reminders';

interface ReportsProps {
  t: T;
  all: CustomerComputed[];
  plan: Plan;
  isPro: boolean;
  isBusiness: boolean;
  shopName: string;
  setShopName: (name: string) => void;
  onExportCsv: () => void;
  onExportPdf: () => void;
  onBackupJson: () => void;
  onOpenUpgrade: (open: boolean, plan: Plan) => void;
}

export default function Reports({
  t, all, plan, isPro, isBusiness, shopName, setShopName,
  onExportCsv, onExportPdf, onBackupJson, onOpenUpgrade,
}: ReportsProps) {
  const [shopDraft, setShopDraft] = useState<string | null>(null);

  const debtors = all.filter((c) => c.risk.balance > 0);
  const overdue = debtors.filter((c) => c.risk.days > 30).reduce((s, c) => s + c.risk.balance, 0);
  const totalOutstanding = debtors.reduce((s, c) => s + c.risk.balance, 0);

  const priority = [...debtors].sort((a, b) => {
    const ro = { red: 0, yellow: 1, green: 2 } as const;
    if (ro[a.risk.level] !== ro[b.risk.level]) return ro[a.risk.level] - ro[b.risk.level];
    return b.risk.balance - a.risk.balance;
  });

  const need = (p: Plan) => (p === 'business' ? t('businessOnly') : t('proOnly'));

  const lockedBtn = (p: Plan, label: string, onClick: () => void) => (
    <button
      onClick={onClick}
      className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 font-semibold"
    >
      <Lock className="w-5 h-5" /> {label} — {need(p)}
    </button>
  );

  const shopLabelText = t('shopName');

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
              <Lock className="w-3 h-3" /> {need('pro')}
            </p>
          )}
        </div>
      </div>

      <div className="bg-white border border-emerald-100 rounded-2xl p-4 space-y-2">
        {isPro ? (
          <>
            <button
              onClick={onExportCsv}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 text-white font-semibold"
            >
              <Download className="w-5 h-5" /> {t('csvExport')}
            </button>
            <button
              onClick={onExportPdf}
              className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-emerald-300 text-emerald-800 font-semibold"
            >
              <Printer className="w-5 h-5" /> {t('pdfExport')}
            </button>
            <p className="text-xs text-emerald-900/50">{t('pdfNote')}</p>
          </>
        ) : (
          <>
            {lockedBtn('pro', t('csvExport'), () => onOpenUpgrade(true, 'pro'))}
            {lockedBtn('pro', t('pdfExport'), () => onOpenUpgrade(true, 'pro'))}
            <p className="text-xs text-emerald-900/50">{t('pdfNote')}</p>
          </>
        )}
        {isBusiness && (
          <button
            onClick={onBackupJson}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-emerald-300 text-emerald-800 font-semibold"
          >
            <FileJson className="w-5 h-5" /> {t('jsonBackup')}
          </button>
        )}
        {!isBusiness && (
          <button
            onClick={() => onOpenUpgrade(true, 'business')}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl text-sm font-semibold text-emerald-800/60"
          >
            <FileJson className="w-4 h-4" /> {t('jsonBackup')} — {need('business')}
          </button>
        )}
      </div>

      {isBusiness && (
        <div className="bg-white border border-emerald-100 rounded-2xl p-4 space-y-2">
          <label className="block text-sm font-medium text-emerald-900">{shopLabelText}</label>
          <div className="flex gap-2">
            <input
              value={shopDraft ?? shopName}
              onChange={(e) => setShopDraft(e.target.value)}
              placeholder={t('shopNamePlaceholder')}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-emerald-200 focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            />
            <button
              onClick={() => {
                setShopName((shopDraft ?? shopName).trim());
                setShopDraft(null);
              }}
              className="min-h-[48px] px-4 rounded-xl bg-emerald-600 text-white font-semibold text-sm"
            >
              {t('save')}
            </button>
          </div>
          <p className="text-xs text-emerald-900/50 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" /> {t('businessFeaturesShopName')}
          </p>
        </div>
      )}

      {isBusiness ? (
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <h3 className="font-bold text-emerald-950 mb-1">{t('priorityList')}</h3>
          <p className="text-xs text-emerald-900/60 mb-3">{t('businessFeaturesPriority')}</p>
          {priority.length === 0 ? (
            <p className="text-sm text-emerald-900/50 text-center py-4">{t('noDebtors')}</p>
          ) : (
            <ul className="divide-y divide-emerald-50">
              {priority.map((c) => {
                const msg = buildReminder({
                  tone: 'friendly',
                  shopName: shopName.trim() || 'hamara dukán',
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
      ) : (
        <div className="bg-white border border-emerald-100 rounded-2xl p-4">
          <h3 className="font-bold text-emerald-950 mb-1">{t('priorityList')}</h3>
          <p className="text-xs text-emerald-900/60 mb-3">{t('businessFeaturesPriority')}</p>
          <button
            onClick={() => onOpenUpgrade(true, 'business')}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-800 font-semibold"
          >
            <Lock className="w-5 h-5" /> {t('priorityList')} — {need('business')}
          </button>
        </div>
      )}
    </div>
  );
}
