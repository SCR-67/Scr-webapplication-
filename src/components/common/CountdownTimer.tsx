import React, { useEffect, useState } from 'react';

interface CountdownTimerProps {
  hoursFromNow?: number;
  label?: string;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ hoursFromNow = 9, label = 'Ends In' }) => {
  const [secondsLeft, setSecondsLeft] = useState(hoursFromNow * 3600 + 1845);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : hoursFromNow * 3600));
    }, 1000);
    return () => clearInterval(interval);
  }, [hoursFromNow]);

  const hrs = Math.floor(secondsLeft / 3600);
  const mins = Math.floor((secondsLeft % 3600) / 60);
  const secs = secondsLeft % 60;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="inline-flex items-center gap-2.5 rounded-xl border border-gold-400/30 bg-obsidian-900/90 px-3.5 py-2">
      <span className="text-[11px] font-mono uppercase tracking-wider text-gold-400">{label}</span>
      <div className="flex items-center gap-1 font-mono text-sm font-bold text-silver-100">
        <span className="rounded bg-obsidian-800 px-1.5 py-0.5 border border-silver-400/15">{pad(hrs)}</span>
        <span className="text-gold-400">:</span>
        <span className="rounded bg-obsidian-800 px-1.5 py-0.5 border border-silver-400/15">{pad(mins)}</span>
        <span className="text-gold-400">:</span>
        <span className="rounded bg-obsidian-800 px-1.5 py-0.5 border border-silver-400/15">{pad(secs)}</span>
      </div>
    </div>
  );
};
