import React from 'react';
import { motion } from 'framer-motion';

interface SCRLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  animated?: boolean;
  className?: string;
}

export const SCRLogo: React.FC<SCRLogoProps> = ({
  size = 'md',
  showTagline = false,
  animated = false,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-9 h-9',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <motion.div
        initial={animated ? { scale: 0.75, opacity: 0, rotateY: -35 } : false}
        animate={animated ? { scale: 1, opacity: 1, rotateY: 0 } : undefined}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`relative ${iconSizes[size]} shrink-0`}
      >
        <svg viewBox="0 0 80 80" fill="none" className="w-full h-full drop-shadow-[0_0_16px_rgba(0,212,255,0.28)]">
          <defs>
            <linearGradient id="scr-obsidian" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#162033" />
              <stop offset="50%" stopColor="#090E17" />
              <stop offset="100%" stopColor="#030508" />
            </linearGradient>
            <linearGradient id="scr-chrome" x1="10" y1="10" x2="70" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="35%" stopColor="#CBD5E1" />
              <stop offset="65%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#F8FAFC" />
            </linearGradient>
            <linearGradient id="scr-accent" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00D4FF" />
              <stop offset="55%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#D4AF37" />
            </linearGradient>
          </defs>
          {/* Outer faceted metallic shield */}
          <path
            d="M40 3L73 19V51L40 77L7 51V19L40 3Z"
            fill="url(#scr-obsidian)"
            stroke="url(#scr-accent)"
            strokeWidth="2"
          />
          <path
            d="M40 9L67 22V48L40 70L13 48V22L40 9Z"
            stroke="url(#scr-chrome)"
            strokeOpacity="0.32"
            strokeWidth="1.2"
          />
          {/* Stylized 3D Interlocked SCR Monogram */}
          <path
            d="M27 31C27 27.5 29.8 25 33.5 25H47V29.5H34.5C32.8 29.5 31.8 30.3 31.8 31.5C31.8 32.7 32.8 33.4 35 33.9L43.5 35.8C47.5 36.7 49.5 39 49.5 42.5C49.5 46.5 46.2 49.5 41.2 49.5H26.5V45H40.5C42.8 45 44.2 44.1 44.2 42.7C44.2 41.4 43.1 40.6 40.8 40.1L32.3 38.2C28.8 37.4 27 35 27 31Z"
            fill="url(#scr-chrome)"
          />
          {/* Top-right & bottom-left kinetic accent blades */}
          <path d="M51 25H59L54 35H49L51 25Z" fill="#00D4FF" />
          <path d="M21 55L26 45H31L29 55H21Z" fill="#D4AF37" />
          {/* Precision horizontal horizon */}
          <rect x="22" y="57" width="36" height="2.4" rx="1.2" fill="url(#scr-accent)" />
        </svg>
      </motion.div>

      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span className={`font-display font-extrabold tracking-[0.18em] metallic-text ${textSizes[size]}`}>
            SCR
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-electric-500 shadow-[0_0_8px_#00D4FF]" />
        </div>
        {showTagline && (
          <span className="mt-1 text-[10px] sm:text-[11px] font-mono tracking-[0.26em] uppercase gold-text">
            SHOP. PLAY. EARN.
          </span>
        )}
      </div>
    </div>
  );
};
