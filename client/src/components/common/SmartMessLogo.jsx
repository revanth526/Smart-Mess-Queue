import React from 'react';

const sizeConfig = {
  sm: { icon: 28, text: 'text-base', sub: 'text-xs' },
  md: { icon: 36, text: 'text-lg', sub: 'text-xs' },
  lg: { icon: 44, text: 'text-xl', sub: 'text-xs' },
  xl: { icon: 56, text: 'text-2xl', sub: 'text-sm' },
};

export const SmartMessLogo = ({
  size = 'md',
  variant = 'full',
  subtitle = 'Dining & Zero-Waste Platform',
  className = '',
  inverted = false,
}) => {
  const config = sizeConfig[size] || sizeConfig.md;
  const plateColor = inverted ? '#FFFFFF' : '#344054';
  const accentColor = inverted ? '#FDBA74' : '#F28C28';
  const surfaceColor = inverted ? '#344054' : '#FFFFFF';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Flat ceramic plate & cutlery mark */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          width={config.icon}
          height={config.icon}
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Outer plate rim */}
          <circle cx="22" cy="22" r="19" fill={accentColor} />
          {/* Inner ceramic bowl */}
          <circle cx="22" cy="22" r="14.5" fill={surfaceColor} />
          {/* Plate well hairline */}
          <circle
            cx="22"
            cy="22"
            r="11"
            stroke={plateColor}
            strokeOpacity="0.16"
            strokeWidth="1.25"
            fill="none"
          />
          {/* Fork (left) */}
          <path
            d="M17.5 15V20C17.5 21.1 18.4 22 19.5 22M19.5 15V29M19.5 22C20.6 22 21.5 21.1 21.5 20V15"
            stroke={plateColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Spoon (right) */}
          <path
            d="M26.5 21.5V29M26.5 21.5C27.88 21.5 29 20.16 29 18.25C29 16.34 27.88 15 26.5 15C25.12 15 24 16.34 24 18.25C24 20.16 25.12 21.5 26.5 21.5Z"
            stroke={plateColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Typography */}
      {variant === 'full' && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span
              className={`font-semibold tracking-tight leading-none ${config.text} ${
                inverted ? 'text-mess-surface' : 'text-mess-ink'
              }`}
            >
              SmartMess
            </span>
            <span
              className={`rounded px-1.5 py-0.5 text-[11px] font-mono font-medium leading-none border ${
                inverted
                  ? 'border-white/20 text-white/80 bg-white/10'
                  : 'border-mess-border text-mess-inkSecondary bg-mess-raised'
              }`}
            >
              Queue
            </span>
          </div>
          {subtitle && (
            <span
              className={`mt-1 font-normal leading-none ${config.sub} ${
                inverted ? 'text-white/70' : 'text-mess-inkMuted'
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
