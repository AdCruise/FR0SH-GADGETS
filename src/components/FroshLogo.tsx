import React, { useId } from 'react';

interface FroshLogoProps {
  inverted?: boolean;
  className?: string;
}

export const FroshLogo: React.FC<FroshLogoProps> = ({ inverted = false, className = '' }) => {
  const maskId = useId();

  return (
    <span
      className={`inline-flex flex-col items-center leading-none select-none ${className}`}
      aria-hidden="true"
    >
      <span
        className={`inline-flex items-baseline font-display font-extrabold leading-none tracking-[-0.03em] text-[20px] sm:text-[23px] ${
          inverted ? 'text-white' : 'text-[#111111] dark:text-white'
        }`}
      >
        <span>FR</span>
        <svg
          viewBox="0 0 36 36"
          className={`inline-block w-[0.765em] h-[0.77em] mx-[0.5px] shrink-0 translate-y-[0.06em] ${
            inverted ? 'text-blue-400' : 'text-[#1447E6] dark:text-blue-400'
          }`}
          fill="currentColor"
        >
          <defs>
            <mask id={maskId}>
              <rect width="36" height="36" fill="white" />
              <polygon
                points="18,10.2 24.75,14.1 24.75,21.9 18,25.8 11.25,21.9 11.25,14.1"
                fill="black"
              />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(0 18 18)" />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(60 18 18)" />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(120 18 18)" />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(180 18 18)" />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(240 18 18)" />
              <line x1="18" y1="10.2" x2="35.5" y2="20.3" stroke="black" strokeWidth="2.2" transform="rotate(300 18 18)" />
            </mask>
          </defs>
          <circle cx="18" cy="18" r="17.5" mask={`url(#${maskId})`} />
        </svg>
        <span>SH</span>
      </span>
      <span
        className={`text-[9px] sm:text-[9.5px] font-extrabold tracking-[0.26em] mt-[1px] ${
          inverted ? 'text-blue-400' : 'text-[#1447E6] dark:text-blue-400'
        }`}
      >
        GADGETS
      </span>
    </span>
  );
};
