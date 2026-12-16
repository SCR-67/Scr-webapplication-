import React, { useState } from 'react';
import { CalendarCheck2, Check, Flame, Gift, Sparkles } from 'lucide-react';
import type { Coupon, RewardEvent } from '../../types';
import { apiFetch } from '../../utils/api';
import { formatDateTime } from '../../utils/format';
import { soundFX } from '../../utils/sound';
import { useNotification } from '../../context/NotificationContext';

const DAILY_LADDER = [
  { day: 1, pts: 50, bonus: '' },
  { day: 2, pts: 75, bonus: '' },
  { day: 3, pts: 100, bonus: '+10% Coupon' },
  { day: 4, pts: 150, bonus: '' },
  { day: 5, pts: 200, bonus: '' },
  { day: 6, pts: 300, bonus: '' },
  { day: 7, pts: 500, bonus: '+25% Jackpot' },
];

interface DailyRewardsGameProps {
  streakCount: number;
  canCheckin: boolean;
  rewardPoints: number;
  rewardEvents: RewardEvent[];
  onRewardUpdate: () => void;
}

export const DailyRewardsGame: React.FC<DailyRewardsGameProps> = ({
  streakCount,
  canCheckin,
  rewardPoints,
  rewardEvents,
  onRewardUpdate,
}) => {
  const [claiming, setClaiming] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const { notify } = useNotification();

  const handleCheckin = async () => {
    setClaiming(true);
    try {
      const res = await apiFetch<{ streakCount: number; pointsEarned: number; coupon: Coupon | null }>(
        '/api/games/daily/checkin',
        { method: 'POST' }
      );
      soundFX.win();
      notify(
        `Day ${res.streakCount} Streak Claimed!`,
        res.coupon
          ? `Earned +${res.pointsEarned} pts & ${res.coupon.code} (${res.coupon.discountPercent}% Demo Off)!`
          : `Earned +${res.pointsEarned} Demo Reward Points!`,
        'success'
      );
      onRewardUpdate();
    } catch (err) {
      notify('Daily Check-In', (err as Error).message, 'info');
    } finally {
      setClaiming(false);
    }
  };

  const handleRedeem = async (tier: '15' | '25') => {
    setRedeeming(true);
    try {
      const res = await apiFetch<{ coupon: Coupon }>('/api/games/redeem', {
        method: 'POST',
        body: JSON.stringify({ tier }),
      });
      soundFX.win();
      notify('Coupon Unlocked!', `Redeemed ${res.coupon.code} (${res.coupon.discountPercent}% Off).`, 'success');
      onRewardUpdate();
    } catch (err) {
      notify('Redemption Info', (err as Error).message, 'error');
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* 7-Day Streak Ladder */}
      <div className="lg:col-span-7 glass-panel rounded-3xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-500/15 border border-pink-400/30 px-3 py-1 text-xs font-mono text-pink-300">
              <CalendarCheck2 className="w-3.5 h-3.5" /> Game 4 • Streak System
            </span>
            <h2 className="font-display text-2xl font-bold text-silver-100 mt-2">SCR Daily Rewards</h2>
          </div>
          <div className="rounded-2xl border border-gold-400/30 bg-gold-500/10 px-4 py-2 text-center">
            <p className="text-[11px] font-mono uppercase text-gold-300">Current Streak</p>
            <p className="font-mono text-xl font-extrabold text-gold-400 inline-flex items-center gap-1">
              <Flame className="w-4 h-4" /> {streakCount} Day{streakCount === 1 ? '' : 's'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {DAILY_LADDER.map((item) => {
            const claimed = item.day <= streakCount;
            const isNext = item.day === (streakCount % 7) + 1 && canCheckin;
            return (
              <div
                key={item.day}
                className={`rounded-2xl p-4 border text-center space-y-1.5 transition-all ${
                  claimed
                    ? 'border-emerald-400/50 bg-emerald-500/10'
                    : isNext
                    ? 'border-electric-400 bg-electric-500/10 ring-1 ring-electric-400/40'
                    : 'border-silver-400/15 bg-obsidian-900/70'
                }`}
              >
                <p className="text-xs font-mono text-silver-400">Day {item.day}</p>
                <p className="font-mono text-lg font-extrabold text-silver-100">+{item.pts}</p>
                <p className="text-[10px] font-mono text-gold-400 min-h-[14px]">{item.bonus || 'Points'}</p>
                {claimed && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-obsidian-950 mt-1">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={handleCheckin}
          disabled={!canCheckin || claiming}
          className="btn-gold w-full py-3.5 text-sm sm:text-base disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Gift className="w-4 h-4" />
          <span>{canCheckin ? 'Claim Today’s Daily Reward' : 'Today’s Reward Claimed — Come Back Tomorrow'}</span>
        </button>

        {/* Points Redemption */}
        <div className="pt-4 border-t border-silver-400/15 space-y-3">
          <h3 className="font-display text-base font-bold text-silver-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-electric-400" /> Convert Reward Points into Demo Coupons
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => handleRedeem('15')}
              disabled={redeeming || rewardPoints < 500}
              className="rounded-xl border border-electric-400/30 bg-obsidian-900/80 p-3.5 text-left hover:border-electric-400 disabled:opacity-45"
            >
              <p className="font-semibold text-sm text-silver-100">15% Off Demo Coupon</p>
              <p className="font-mono text-xs text-electric-400 mt-1">Redeem 500 Reward Points</p>
            </button>
            <button
              onClick={() => handleRedeem('25')}
              disabled={redeeming || rewardPoints < 900}
              className="rounded-xl border border-gold-400/30 bg-obsidian-900/80 p-3.5 text-left hover:border-gold-400 disabled:opacity-45"
            >
              <p className="font-semibold text-sm text-silver-100">25% Off VIP Demo Coupon</p>
              <p className="font-mono text-xs text-gold-400 mt-1">Redeem 900 Reward Points</p>
            </button>
          </div>
        </div>
      </div>

      {/* Reward History */}
      <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-silver-100">Reward History</h3>
        {rewardEvents.length === 0 ? (
          <p className="text-sm text-silver-400 py-8 text-center">
            Play games or sign in to view your persistent reward ledger.
          </p>
        ) : (
          <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {rewardEvents.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl bg-obsidian-900/80 border border-silver-400/10 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-silver-100 truncate">{ev.description}</p>
                  <p className="text-[11px] font-mono text-silver-500 mt-0.5">{formatDateTime(ev.createdAt)}</p>
                </div>
                <span
                  className={`font-mono text-xs font-bold shrink-0 ${
                    ev.points >= 0 ? 'text-emerald-400' : 'text-gold-400'
                  }`}
                >
                  {ev.points >= 0 ? `+${ev.points}` : ev.points} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
