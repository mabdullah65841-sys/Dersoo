'use client';

interface LogoProps {
  showText?: boolean;
  light?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function Logo({
  showText = true,
  light = false,
  className = '',
  size = 'md',
}: LogoProps) {
  const sizes = {
    sm: { icon: 'w-4 h-4', text: 'text-sm', container: 'w-7.5 h-7.5', gap: 'gap-2' },
    md: { icon: 'w-5.5 h-5.5', text: 'text-lg', container: 'w-10 h-10', gap: 'gap-2.5' },
    lg: { icon: 'w-7 h-7', text: 'text-2xl', container: 'w-13 h-13', gap: 'gap-3' },
  };

  const s = sizes[size];

  return (
    <div className={`flex items-center ${s.gap} ${className}`}>
      {/* Icon Container with Emerald Brand styling */}
      <div
        className={`
          ${s.container} rounded-xl flex-shrink-0
          bg-emerald-600/10 border border-emerald-500/20
          flex items-center justify-center
          shadow-xs shadow-emerald-500/5
        `}
      >
        <svg
          className={`${s.icon} text-slate-850`}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Book Outer Cover */}
          <path
            d="M 22 38 
               C 22 38, 34 32, 48 40 
               L 48 76 
               C 32 68, 22 72, 22 72 
               Z"
            stroke={light ? "#E2E8F0" : "#0F172A"}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 78 38 
               C 78 38, 66 32, 52 40 
               L 52 76 
               C 66 68, 78 72, 78 72 
               Z"
            stroke={light ? "#E2E8F0" : "#0F172A"}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Book Inner Page */}
          <path
            d="M 28 44 
               C 28 44, 36 39, 48 45 
               L 48 70"
            stroke={light ? "#94A3B8" : "#334155"}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 72 44 
               C 72 44, 64 39, 52 45 
               L 52 70"
            stroke={light ? "#94A3B8" : "#334155"}
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Glowing Green Swoosh */}
          <path
            d="M 34 60 
               C 36 50, 44 45, 50 48 
               C 56 51, 62 45, 64 38"
            stroke="#10B981"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Wordmark */}
      {showText && (
        <span
          className={`
            font-heading font-black tracking-tight leading-none uppercase
            ${s.text}
            ${light ? 'text-white' : 'text-slate-900'}
          `}
        >
          Dersoo
        </span>
      )}
    </div>
  );
}

export default Logo;
