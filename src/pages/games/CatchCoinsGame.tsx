import React, { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Trophy, Zap } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatCooldown } from '../../utils/format';
import { soundFX } from '../../utils/sound';
import { useNotification } from '../../context/NotificationContext';
import type { Coupon } from '../../types';

interface FallingItem {
  x: number;
  y: number;
  speed: number;
  radius: number;
  kind: 'gold' | 'gem' | 'bomb';
}

interface CatchCoinsGameProps {
  cooldownMs: number;
  onRewardUpdate: () => void;
}

export const CatchCoinsGame: React.FC<CatchCoinsGameProps> = ({ cooldownMs, onRewardUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playing, setPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [resultMsg, setResultMsg] = useState<string | null>(null);
  const [unlockedCoupon, setUnlockedCoupon] = useState<Coupon | null>(null);
  const { notify } = useNotification();

  const stateRef = useRef({
    basketX: 280,
    basketWidth: 94,
    items: [] as FallingItem[],
    score: 0,
    coinsCaught: 0,
    keys: { left: false, right: false },
    running: false,
  });

  const finishGame = async (finalScore: number, coinsCaught: number) => {
    setPlaying(false);
    stateRef.current.running = false;
    try {
      const res = await apiFetch<{
        cooldownActive: boolean;
        pointsEarned: number;
        coupon: Coupon | null;
        message: string;
      }>('/api/games/catch/complete', {
        method: 'POST',
        body: JSON.stringify({ score: finalScore, coinsCaught }),
      });
      setResultMsg(res.message);
      setUnlockedCoupon(res.coupon);
      if (res.pointsEarned > 0) {
        soundFX.win();
        onRewardUpdate();
        notify('Catch the Coins!', res.message, 'success');
      } else {
        notify('Practice Complete', res.message, 'info');
      }
    } catch (err) {
      setResultMsg((err as Error).message);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') stateRef.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') stateRef.current.keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;

    const timerInterval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerInterval);
          finishGame(stateRef.current.score, stateRef.current.coinsCaught);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    let animId = 0;
    let frame = 0;

    const loop = () => {
      const canvas = canvasRef.current;
      if (!canvas || !stateRef.current.running) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const s = stateRef.current;
      const W = canvas.width;
      const H = canvas.height;

      // Keyboard steering
      if (s.keys.left) s.basketX = Math.max(0, s.basketX - 7.5);
      if (s.keys.right) s.basketX = Math.min(W - s.basketWidth, s.basketX + 7.5);

      // Spawn items
      frame++;
      if (frame % 22 === 0) {
        const roll = Math.random();
        const kind: FallingItem['kind'] = roll < 0.65 ? 'gold' : roll < 0.86 ? 'gem' : 'bomb';
        s.items.push({
          x: 24 + Math.random() * (W - 48),
          y: -20,
          speed: 3.1 + Math.random() * 2.6,
          radius: kind === 'gem' ? 14 : 16,
          kind,
        });
      }

      // Draw Background
      ctx.fillStyle = '#060A13';
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }

      const basketY = H - 36;

      // Update & draw items
      const nextItems: FallingItem[] = [];
      for (const item of s.items) {
        item.y += item.speed;

        // Collision with basket
        if (
          item.y + item.radius >= basketY &&
          item.y - item.radius <= basketY + 18 &&
          item.x >= s.basketX - 8 &&
          item.x <= s.basketX + s.basketWidth + 8
        ) {
          if (item.kind === 'gold') {
            s.score += 15;
            s.coinsCaught += 1;
            soundFX.coin();
          } else if (item.kind === 'gem') {
            s.score += 35;
            s.coinsCaught += 1;
            soundFX.match();
          } else {
            s.score = Math.max(0, s.score - 25);
            soundFX.hazard();
          }
          setScore(s.score);
          continue;
        }

        if (item.y < H + 30) {
          nextItems.push(item);

          ctx.save();
          ctx.beginPath();
          if (item.kind === 'gold') {
            ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#FBBF24';
            ctx.fill();
            ctx.strokeStyle = '#FEF08A';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = '#04060A';
            ctx.font = 'bold 11px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('₹', item.x, item.y + 1);
          } else if (item.kind === 'gem') {
            ctx.moveTo(item.x, item.y - 16);
            ctx.lineTo(item.x + 14, item.y);
            ctx.lineTo(item.x, item.y + 16);
            ctx.lineTo(item.x - 14, item.y);
            ctx.closePath();
            ctx.fillStyle = '#00D4FF';
            ctx.fill();
          } else {
            ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#EF4444';
            ctx.fill();
            ctx.fillStyle = '#FFF';
            ctx.font = 'bold 13px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✕', item.x, item.y + 1);
          }
          ctx.restore();
        }
      }
      s.items = nextItems;

      // Draw Collector Tray
      const grad = ctx.createLinearGradient(s.basketX, basketY, s.basketX + s.basketWidth, basketY);
      grad.addColorStop(0, '#00D4FF');
      grad.addColorStop(1, '#D4AF37');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(s.basketX, basketY, s.basketWidth, 16, 8);
      ctx.fill();

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => {
      clearInterval(timerInterval);
      cancelAnimationFrame(animId);
    };
  }, [playing]);

  const startGame = () => {
    stateRef.current.items = [];
    stateRef.current.score = 0;
    stateRef.current.coinsCaught = 0;
    stateRef.current.basketX = 250;
    stateRef.current.running = true;
    setScore(0);
    setTimeLeft(30);
    setResultMsg(null);
    setUnlockedCoupon(null);
    setPlaying(true);
    soundFX.click();
  };

  const moveBasketToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX - stateRef.current.basketWidth / 2;
    stateRef.current.basketX = Math.max(0, Math.min(canvas.width - stateRef.current.basketWidth, x));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 glass-panel rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="font-mono text-sm">
            Score: <span className="text-gold-400 font-bold text-lg">{score}</span>
          </div>
          <div className="font-mono text-sm">
            Time: <span className={`font-bold text-lg ${timeLeft <= 7 ? 'text-red-400' : 'text-electric-400'}`}>{timeLeft}s</span>
          </div>
        </div>

        <div className="relative rounded-2xl overflow-hidden border border-silver-400/20 bg-[#060A13]">
          <canvas
            ref={canvasRef}
            width={620}
            height={380}
            onMouseMove={(e) => playing && moveBasketToClientX(e.clientX)}
            onTouchMove={(e) => {
              if (!playing || !e.touches[0]) return;
              moveBasketToClientX(e.touches[0].clientX);
            }}
            className="w-full h-auto block touch-none cursor-ew-resize"
          />

          {!playing && (
            <div className="absolute inset-0 bg-obsidian-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center space-y-4">
              <Trophy className="w-10 h-10 text-gold-400" />
              <h3 className="font-display text-2xl font-bold text-silver-100">
                {resultMsg ? `Final Score: ${score}` : 'SCR Catch The Coins'}
              </h3>
              {resultMsg && (
                <p className="text-sm text-emerald-300 max-w-md">{resultMsg}</p>
              )}
              {unlockedCoupon && (
                <div className="rounded-xl border border-gold-400/40 bg-gold-500/10 px-4 py-2 font-mono text-sm text-gold-300">
                  Unlocked Coupon: <strong>{unlockedCoupon.code}</strong> ({unlockedCoupon.discountPercent}% Off)
                </div>
              )}
              <button onClick={startGame} className="btn-gold px-7 py-3 text-sm">
                {resultMsg ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{resultMsg ? 'Play Again' : 'Start 30s Arcade'}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 border border-gold-400/30 px-3 py-1 text-xs font-mono text-gold-300">
          <Zap className="w-3.5 h-3.5" /> Game 2 • Reflex Arcade
        </span>
        <h2 className="font-display text-2xl font-bold text-silver-100">Catch The Coins</h2>
        <p className="text-sm text-silver-400 leading-relaxed">
          Collect falling gold SCR coins (+15) and electric-blue gems (+35) while dodging red glitch orbs (-25). Score 180+ to unlock a bonus demo discount coupon!
        </p>

        <div className="rounded-xl bg-obsidian-900/80 border border-silver-400/15 p-4 text-xs text-silver-300 space-y-1.5">
          <p className="font-semibold text-silver-100">Controls (Mouse / Keyboard / Touch):</p>
          <p>• Desktop: Move mouse over the arena OR press <kbd className="px-1.5 py-0.5 rounded bg-obsidian-800 border border-silver-400/20">←</kbd> <kbd className="px-1.5 py-0.5 rounded bg-obsidian-800 border border-silver-400/20">→</kbd> / <kbd className="px-1.5 py-0.5 rounded bg-obsidian-800 border border-silver-400/20">A</kbd> <kbd className="px-1.5 py-0.5 rounded bg-obsidian-800 border border-silver-400/20">D</kbd></p>
          <p>• Mobile / Tablet: Drag finger smoothly across the game screen.</p>
        </div>

        {cooldownMs > 0 && (
          <div className="rounded-xl border border-silver-400/20 bg-obsidian-900/80 p-3 text-xs font-mono text-silver-300">
            Reward Points Cooldown: {formatCooldown(cooldownMs)} (Practice mode always open!)
          </div>
        )}
      </div>
    </div>
  );
};
