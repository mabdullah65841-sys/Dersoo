import React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  caption?: string;
  icon: React.ReactNode;
  iconBgClass?: string;
  variant?: 'emerald' | 'indigo' | 'amber' | 'violet' | 'slate' | 'rose';
  trend?: { value: string; positive: boolean };
}

const variantConfig: Record<string, { icon: string; accent: string; ring: string }> = {
  emerald: {
    icon: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    accent: 'from-emerald-500/10 to-transparent',
    ring: 'ring-emerald-500/10',
  },
  indigo: {
    icon: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    accent: 'from-indigo-500/10 to-transparent',
    ring: 'ring-indigo-500/10',
  },
  amber: {
    icon: 'bg-amber-50 text-amber-600 border-amber-100',
    accent: 'from-amber-500/10 to-transparent',
    ring: 'ring-amber-500/10',
  },
  violet: {
    icon: 'bg-violet-50 text-violet-600 border-violet-100',
    accent: 'from-violet-500/10 to-transparent',
    ring: 'ring-violet-500/10',
  },
  slate: {
    icon: 'bg-slate-100 text-slate-700 border-slate-200',
    accent: 'from-slate-500/5 to-transparent',
    ring: 'ring-slate-500/5',
  },
  rose: {
    icon: 'bg-rose-50 text-rose-600 border-rose-100',
    accent: 'from-rose-500/10 to-transparent',
    ring: 'ring-rose-500/10',
  },
};

export function KpiCard({
  title,
  value,
  caption,
  icon,
  iconBgClass,
  variant = 'slate',
  trend,
}: KpiCardProps) {
  const config = variantConfig[variant] || variantConfig.slate;
  const selectedBgClass = iconBgClass || config.icon;

  return (
    <div className={`relative overflow-hidden bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group`}>
      {/* Subtle gradient accent at top */}
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${config.accent}`} />

      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${selectedBgClass} group-hover:scale-110 transition-transform duration-300`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-2xl font-bold font-heading text-slate-900 tracking-tight leading-tight">
          {value}
        </div>
        <div className="text-xs text-slate-500 font-semibold mt-0.5">{title}</div>
        {caption && (
          <div className="text-[10px] text-slate-400 font-semibold mt-1">{caption}</div>
        )}
        {trend && (
          <div
            className={`inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
              trend.positive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {trend.positive ? '↑' : '↓'} {trend.value}
          </div>
        )}
      </div>
    </div>
  );
}

export default KpiCard;
