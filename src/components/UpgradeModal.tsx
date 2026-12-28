import { Check, Cloud, Lock, Star, Wand2, Building2, RotateCcw } from 'lucide-react';
import Modal from './Modal';
import type { T } from '@/lib/i18n';
import type { Plan } from '@/lib/types';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  t: T;
  plan: Plan;
  lockedPlan: Plan;
  onSimulate: (plan: Plan) => void;
  reason: 'general' | 'export';
}

const planRank: Record<Plan, number> = { free: 0, pro: 1, business: 2 };

interface PlanCard {
  id: Plan;
  nameKey: string;
  price: string;
  icon: typeof Check;
  features: string[];
  highlight?: boolean;
}

export default function UpgradeModal({ open, onClose, t, plan, lockedPlan, onSimulate, reason }: UpgradeModalProps) {
  const planName = (p: Plan) => t(p === 'business' ? 'business' : p === 'pro' ? 'pro' : 'free');

  const cards: PlanCard[] = [
    {
      id: 'free',
      nameKey: 'free',
      price: '$0',
      icon: Check,
      features: [t('freeFeaturesLedger'), t('freeFeaturesRisk'), t('freeFeaturesBasic')],
    },
    {
      id: 'pro',
      nameKey: 'pro',
      price: '$5',
      icon: Star,
      highlight: true,
      features: [t('proFeaturesExport'), t('proFeaturesInsights')],
    },
    {
      id: 'business',
      nameKey: 'business',
      price: '$10',
      icon: Building2,
      features: [t('businessFeaturesPriority'), t('businessFeaturesShopName'), t('businessFeaturesBackup')],
    },
  ];

  return (
    <Modal open={open} onClose={onClose} title={t('choosePlan')} wide>
      <div className="space-y-4">
        {reason === 'export' && planRank[lockedPlan] > planRank[plan] && (
          <p className="text-sm bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-4 py-3 flex items-center gap-2">
            <Lock className="w-4 h-4 flex-shrink-0" /> {t('needPlan').replace('{plan}', planName(lockedPlan))}
          </p>
        )}

        <div className="grid sm:grid-cols-3 gap-3">
          {cards.map((card) => {
            const Icon = card.icon;
            const active = plan === card.id;
            return (
              <div
                key={card.id}
                className={`rounded-2xl p-4 relative ${
                  active ? 'border-2 border-emerald-600 bg-emerald-50/50' : card.highlight ? 'border border-emerald-300' : 'border border-emerald-200'
                }`}
              >
                {card.highlight && !active && (
                  <span className="absolute -top-2.5 right-4 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3" /> {t('pro')}
                  </span>
                )}
                {active && (
                  <span className="absolute -top-2.5 right-4 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {t('currentPlan')}
                  </span>
                )}
                <p className="font-bold text-emerald-950 flex items-center gap-1.5">
                  <Icon className="w-4 h-4 text-emerald-600" /> {t(card.nameKey)}
                </p>
                <p className="text-2xl font-bold text-emerald-950 mt-1">
                  {card.price} <span className="text-sm font-normal text-emerald-900/50">{card.id === 'free' ? '' : t('perMonth')}</span>
                </p>
                <ul className="mt-3 space-y-2 text-sm text-emerald-900/80">
                  {card.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
                {card.id === 'business' && (
                  <div className="mt-3 pt-3 border-t border-emerald-200 space-y-1.5">
                    <p className="text-xs text-emerald-900/50 flex items-center gap-2"><Cloud className="w-3.5 h-3.5" />{t('cloudBackup')} — {t('comingSoon')}</p>
                    <p className="text-xs text-emerald-900/50 flex items-center gap-2"><Building2 className="w-3.5 h-3.5" />{t('multiShops')} — {t('comingSoon')}</p>
                  </div>
                )}
                {active ? (
                  card.id === 'free' ? null : (
                    <button
                      onClick={() => {
                        onSimulate('free');
                        onClose();
                      }}
                      className="mt-3 w-full min-h-[44px] rounded-xl border border-emerald-300 text-emerald-800 font-semibold flex items-center justify-center gap-2 text-sm"
                    >
                      <RotateCcw className="w-4 h-4" /> {t('switchFree')}
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => {
                      onSimulate(card.id);
                      onClose();
                    }}
                    className="mt-3 w-full min-h-[44px] rounded-xl bg-emerald-600 text-white font-bold flex items-center justify-center gap-2 text-sm"
                  >
                    <Wand2 className="w-4 h-4" /> {t('simUpgrade')}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {plan !== 'free' && (
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-emerald-700 bg-emerald-100 rounded-xl px-4 py-3 flex-1 text-center">
              {plan === 'business' ? t('businessActive') : t('proActive')}
            </p>
            <button
              onClick={() => {
                onSimulate('free');
                onClose();
              }}
              className="min-h-[48px] px-4 rounded-xl border border-emerald-300 text-emerald-800 font-semibold text-sm"
            >
              {t('switchFree')}
            </button>
          </div>
        )}
        <p className="text-[11px] text-emerald-900/40 text-center">Demo — no real payment is processed.</p>
      </div>
    </Modal>
  );
}
