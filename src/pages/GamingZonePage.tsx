import React, { useCallback, useEffect, useState } from 'react';
import {
  Brain,
  CalendarCheck2,
  Coins,
  Copy,
  Disc3,
  Gamepad2,
  Tag,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { Coupon, RewardEvent } from '../types';
import { apiFetch } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSound } from '../context/SoundContext';
import { useNotification } from '../context/NotificationContext';
import { SpinWheelGame } from './games/SpinWheelGame';
import { CatchCoinsGame } from './games/CatchCoinsGame';
import { MemoryChallengeGame } from './games/MemoryChallengeGame';
import { DailyRewardsGame } from './games/DailyRewardsGame';

interface GameStatusResponse {
  isAuthenticated: boolean;
  rewardPoints: number;
  streakCount: number;
  canDailyCheckin: boolean;
  cooldowns: {
    spinRemainingMs: number;
    catchRemainingMs: number;
    memoryRemainingMs: number;
  };
  coupons: Coupon[];
  rewardEvents: RewardEvent[];
}

export const GamingZonePage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'spin' | 'catch' | 'memory' | 'daily'>('spin');
  const [status, setStatus] = useState<GameStatusResponse | null>(null);
  const { refreshUser } = useAuth();
  const { applyCoupon } = useCart();
  const { muted, toggleMute } = useSound();
  const { notify } = useNotification();

  const loadStatus = useCallback(async () => {
    try {
      const res = await apiFetch<GameStatusResponse>('/api/games/status');
      setStatus(res);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleRewardUpdate = async () => {
    await Promise.all([loadStatus(), refreshUser()]);
  };

  const tabs = [
    { id: 'spin', label: 'Spin The Wheel', icon: Disc3 },
    { id: 'catch', label: 'Catch The Coins', icon: Coins },
    { id: 'memory', label: 'Memory Challenge', icon: Brain },
    { id: 'daily', label: 'Daily Rewards', icon: CalendarCheck2 },
  ] as const;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Gaming Header HUD */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-electric-400/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-gold-400/15 border border-gold-400/35 px-3.5 py-1 text-xs font-mono uppercase tracking-widest text-gold-300">
            <Gamepad2 className="w-3.5 h-3.5" /> SCR Gaming Zone
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold metallic-text">
            PLAY GAMES. WIN REWARDS.
          </h1>
          <p className="text-xs sm:text-sm text-silver-400">
            Demo Promotional Coupons &amp; Reward Points — win real discounts applicable directly to your SCR demo cart.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-gold-400/35 bg-obsidian-900/90 px-4 py-2.5">
            <p className="text-[10px] font-mono uppercase text-silver-400">Reward Points</p>
            <p className="font-mono text-xl font-extrabold text-gold-400 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              {status?.rewardPoints ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-electric-400/35 bg-obsidian-900/90 px-4 py-2.5">
            <p className="text-[10px] font-mono uppercase text-silver-400">Coupon Wallet</p>
            <p className="font-mono text-xl font-extrabold text-electric-400">
              {status?.coupons.length ?? 0} Active
            </p>
          </div>
          <button
            onClick={toggleMute}
            className="btn-secondary py-3 px-4 text-xs"
            aria-label="Toggle Game Audio"
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-electric-400" />}
            <span>{muted ? 'Audio Muted' : 'Audio On'}</span>
          </button>
        </div>
      </div>

      {/* Game Tabs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`rounded-2xl p-4 border flex items-center gap-3 font-display font-bold text-sm sm:text-base transition-all ${
              activeTab === t.id
                ? 'border-electric-400 bg-electric-500/15 text-electric-400 shadow-electric'
                : 'border-silver-400/15 bg-obsidian-900/70 text-silver-300 hover:border-silver-400/35'
            }`}
          >
            <t.icon className="w-5 h-5 shrink-0" />
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Active Game Arena */}
      <div>
        {activeTab === 'spin' && (
          <SpinWheelGame
            cooldownMs={status?.cooldowns.spinRemainingMs ?? 0}
            rewardPoints={status?.rewardPoints ?? 0}
            onRewardUpdate={handleRewardUpdate}
          />
        )}
        {activeTab === 'catch' && (
          <CatchCoinsGame
            cooldownMs={status?.cooldowns.catchRemainingMs ?? 0}
            onRewardUpdate={handleRewardUpdate}
          />
        )}
        {activeTab === 'memory' && (
          <MemoryChallengeGame
            cooldownMs={status?.cooldowns.memoryRemainingMs ?? 0}
            onRewardUpdate={handleRewardUpdate}
          />
        )}
        {activeTab === 'daily' && (
          <DailyRewardsGame
            streakCount={status?.streakCount ?? 0}
            canCheckin={status?.canDailyCheckin ?? true}
            rewardPoints={status?.rewardPoints ?? 0}
            rewardEvents={status?.rewardEvents ?? []}
            onRewardUpdate={handleRewardUpdate}
          />
        )}
      </div>

      {/* User's Demo Coupon Wallet */}
      {status && status.coupons.length > 0 && (
        <section className="glass-panel rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-bold text-silver-100 flex items-center gap-2">
              <Tag className="w-5 h-5 text-gold-400" />
              <span>Your Demo Promotional Coupon Wallet</span>
            </h2>
            <span className="text-[11px] font-mono text-silver-400">
              Clearly labeled for SCR Demo Checkout only
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {status.coupons.map((c) => (
              <div
                key={c.code}
                className="rounded-2xl border border-silver-400/15 bg-obsidian-900/80 p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-gold-400">{c.code}</span>
                    <span className="rounded-full bg-electric-500/15 px-2.5 py-0.5 text-[11px] font-bold text-electric-400">
                      {c.discountPercent}% OFF
                    </span>
                  </div>
                  <p className="text-xs text-silver-300 mt-1">{c.title}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code);
                      notify('Copied', `${c.code} copied.`, 'info');
                    }}
                    className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button
                    onClick={() =>
                      applyCoupon(c.code).catch((err) => notify('Cart Info', err.message, 'info'))
                    }
                    className="btn-primary py-1.5 px-3 text-xs flex-1 justify-center"
                  >
                    Apply to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
