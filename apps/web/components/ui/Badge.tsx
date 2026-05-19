'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';

type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'indigo'
  | 'violet'
  | 'amber'
  | 'emerald'
  | 'outline'
  | 'slate';

type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: LucideIcon;
  dot?: boolean;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-700 border border-slate-200',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
  indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  violet: 'bg-violet-50 text-violet-700 border border-violet-200',
  amber: 'bg-amber-50 text-amber-700 border border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  outline: 'bg-transparent text-slate-600 border border-slate-300',
  slate: 'bg-slate-800 text-slate-100 border border-slate-700',
};

const dotColors: Record<BadgeVariant, string> = {
  default: 'bg-slate-400',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-red-500',
  indigo: 'bg-indigo-500',
  violet: 'bg-violet-500',
  amber: 'bg-amber-500',
  emerald: 'bg-emerald-500',
  outline: 'bg-slate-400',
  slate: 'bg-slate-300',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-1.5 py-0.5 text-[10px] gap-1 rounded-md',
  md: 'px-2.5 py-1 text-xs gap-1.5 rounded-lg',
  lg: 'px-3 py-1.5 text-sm gap-2 rounded-lg',
};

const iconSizes: Record<BadgeSize, number> = {
  sm: 10,
  md: 12,
  lg: 14,
};

const dotSizes: Record<BadgeSize, string> = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
  lg: 'w-2.5 h-2.5',
};

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  icon: Icon,
  dot = false,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center font-semibold tracking-wide
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {/* Pulsing dot indicator */}
      {dot && (
        <span className={`relative flex ${dotSizes[size]}`}>
          <span
            className={`
              animate-ping absolute inline-flex h-full w-full rounded-full opacity-60
              ${dotColors[variant]}
            `}
          />
          <span
            className={`
              relative inline-flex rounded-full ${dotSizes[size]}
              ${dotColors[variant]}
            `}
          />
        </span>
      )}

      {/* Icon */}
      {Icon && !dot && (
        <Icon
          size={iconSizes[size]}
          className="flex-shrink-0"
          strokeWidth={2}
        />
      )}

      {/* Label */}
      {children}
    </span>
  );
}

export default Badge;
