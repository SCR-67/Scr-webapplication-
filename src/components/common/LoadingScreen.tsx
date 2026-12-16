import React from 'react';
import { SCRLogo } from '../brand/SCRLogo';

export const LoadingScreen: React.FC<{ label?: string }> = ({ label = 'Loading SCR Studio...' }) => {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-5 py-16">
      <SCRLogo size="md" showTagline animated />
      <div className="w-44 h-1 rounded-full bg-obsidian-800 overflow-hidden">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-electric-500 to-gold-400 animate-shimmer bg-[length:200%_100%]" />
      </div>
      <p className="text-xs font-mono uppercase tracking-widest text-silver-400">{label}</p>
    </div>
  );
};
