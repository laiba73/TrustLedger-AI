import { Check, Cloud, BellOff, Lock, ShieldCheck, FileSpreadsheet, Star, Wand2 } from 'lucide-react';
import Modal from './Modal';
import type { T } from '@/lib/i18n';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  t: T;
  isPro: boolean;
  onSimulate: () => void;
  reason: 'general' | 'export';
}

export default function UpgradeModal({ open, onClose, t, isPro, onSimulate, reason }: UpgradeModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={t('choosePlan')} wide>
      <div className="space-y-4">
        {reason === 'export' && !isPro && (
          <p className="text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 flex items-center gap-2">
            <Lock className="w-4 h-4 flex-shrink-0" /> {t('proLockMsg')}
          </p>
        )}

        <div className="grid sm:grid-cols-2 gap-3">
          <div className="border border-emerald-200 rounded-2xl p-4">
            <p className="font-bold text-emerald-950">{t('free')}</p>
            <p className="text-2xl font-bold text-emerald-950 mt-1">
              $0 <span className="text-sm font-normal text-emerald-900/50">{t('perMonth')}</span>
            </p>
            <ul className="mt-3 space-y-2 text-sm text-emerald-900/80">
              <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('freeFeaturesLedger')}</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('freeFeaturesRisk')}</li>
              <li className="flex gap-2"><Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('freeFeaturesBasic')}</li>
            </ul>
          </div>

          <div className="border-2 border-emerald-600 rounded-2xl p-4 relative bg-emerald-50/50">
            <span className="absolute -top-2.5 right-4 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Star className="w-3 h-3" /> {t('pro')}
            </span>
            <p className="font-bold text-emerald-950">{t('pro')}</p>
            <p className="text-2xl font-bold text-emerald-950 mt-1">
              $2 <span className="text-sm font-normal text-emerald-900/50">{t('perMonth')}</span>
            </p>
            <ul className="mt-3 space-y-2 text-sm text-emerald-900/80">
              <li className="flex gap-2"><FileSpreadsheet className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('proFeaturesExport')}</li>
              <li className="flex gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('proFeaturesInsights')}</li>
              <li className="flex gap-2"><Wand2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />{t('proFeaturesPriority')}</li>
            </ul>
            <div className="mt-3 pt-3 border-t border-emerald-200 space-y-1.5">
              <p className="text-xs text-emerald-900/50 flex items-center gap-2"><Cloud className="w-3.5 h-3.5" />{t('cloudBackup')} — {t('comingSoon')}</p>
              <p className="text-xs text-emerald-900/50 flex items-center gap-2"><BellOff className="w-3.5 h-3.5" />{t('autoReminders')} — {t('comingSoon')}</p>
            </div>
          </div>
        </div>

        {isPro ? (
          <p className="text-center text-sm font-semibold text-emerald-700 bg-emerald-100 rounded-xl py-3">{t('proActive')}</p>
        ) : (
          <button
            onClick={() => {
              onSimulate();
              onClose();
            }}
            className="w-full min-h-[48px] rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2"
          >
            <Wand2 className="w-5 h-5" /> {t('simUpgrade')}
          </button>
        )}
        <p className="text-[11px] text-emerald-900/40 text-center">Demo — no real payment is processed.</p>
      </div>
    </Modal>
  );
}
