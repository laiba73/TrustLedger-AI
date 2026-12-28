import type { RiskLevel } from '@/lib/types';
import type { T } from '@/lib/i18n';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

const STYLES: Record<RiskLevel, { chip: string; dot: string; labelKey: string }> = {
  green: { chip: 'bg-green-100 text-green-800 border-green-200', dot: 'bg-green-500', labelKey: 'riskGreen' },
  yellow: { chip: 'bg-amber-100 text-amber-800 border-amber-200', dot: 'bg-amber-500', labelKey: 'riskYellow' },
  red: { chip: 'bg-red-100 text-red-800 border-red-200', dot: 'bg-red-500', labelKey: 'riskRed' },
};

export function RiskChip({ level, t }: { level: RiskLevel; t: T }) {
  const s = STYLES[level];
  const Icon = level === 'green' ? ShieldCheck : level === 'yellow' ? ShieldAlert : ShieldX;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${s.chip}`}>
      <Icon className="w-3.5 h-3.5" />
      {t(s.labelKey)}
    </span>
  );
}

export default STYLES;
