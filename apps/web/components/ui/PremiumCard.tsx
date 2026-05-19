import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  variant?: 'default' | 'dark' | 'gradient' | 'glass';
  noPadding?: boolean;
  accent?: 'emerald' | 'indigo' | 'purple' | 'amber' | 'rose' | 'none';
}

const accentBorderMap: Record<string, string> = {
  emerald: 'border-t-2 border-t-emerald-500',
  indigo: 'border-t-2 border-t-indigo-500',
  purple: 'border-t-2 border-t-purple-500',
  amber: 'border-t-2 border-t-amber-500',
  rose: 'border-t-2 border-t-rose-500',
  none: '',
};

const variantMap: Record<string, string> = {
  default: 'bg-white border border-slate-200/80 shadow-sm hover:shadow-lg hover:-translate-y-0.5',
  dark: 'bg-slate-950 border border-slate-800/80 text-white shadow-lg',
  gradient: 'bg-gradient-to-br from-white to-slate-50 border border-slate-200/60 shadow-sm hover:shadow-lg hover:-translate-y-0.5',
  glass: 'bg-white/70 backdrop-blur-xl border border-slate-200/50 shadow-sm hover:shadow-lg hover:-translate-y-0.5',
};

export function PremiumCard({
  title,
  subtitle,
  children,
  actions,
  className = '',
  variant = 'default',
  noPadding = false,
  accent = 'none',
}: CardProps) {
  const variantClasses = variantMap[variant] || variantMap.default;
  const accentClasses = accentBorderMap[accent] || '';

  return (
    <div
      className={`rounded-2xl transition-all duration-300 ${variantClasses} ${accentClasses} ${
        noPadding ? '' : 'p-6'
      } ${className}`}
    >
      {(title || subtitle || actions) && (
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            {title && (
              <h3
                className={`font-heading font-extrabold text-lg tracking-tight ${
                  variant === 'dark' ? 'text-white' : 'text-slate-900'
                }`}
              >
                {title}
              </h3>
            )}
            {subtitle && (
              <p
                className={`text-xs font-semibold mt-0.5 ${
                  variant === 'dark' ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div
        className={`text-sm leading-relaxed ${
          variant === 'dark' ? 'text-slate-300' : 'text-slate-700'
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default PremiumCard;
