import React, { useEffect, useState } from 'react';
import { Brain, RotateCcw, Sparkles } from 'lucide-react';
import { apiFetch } from '../../utils/api';
import { formatCooldown } from '../../utils/format';
import { soundFX } from '../../utils/sound';
import { useNotification } from '../../context/NotificationContext';
import type { Coupon } from '../../types';

const CARD_PAIRS = [
  { key: 'iphone', label: 'iPhone Pro', img: 'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp' },
  { key: 'macbook', label: 'MacBook', img: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp' },
  { key: 'jordan', label: 'Sneaker', img: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp' },
  { key: 'watch', label: 'Watch', img: 'https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp' },
  { key: 'perfume', label: 'Parfum', img: 'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp' },
  { key: 'sofa', label: 'Sofa', img: 'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp' },
  { key: 'airpods', label: 'AirPods', img: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp' },
  { key: 'cricket', label: 'Cricket', img: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-bat/1.webp' },
];

interface CardState {
  uid: number;
  key: string;
  label: string;
  img: string;
  flipped: boolean;
  matched: boolean;
}

function buildShuffledDeck(): CardState[] {
  const doubled = [...CARD_PAIRS, ...CARD_PAIRS].map((item, idx) => ({
    uid: idx,
    key: item.key,
    label: item.label,
    img: item.img,
    flipped: false,
    matched: false,
  }));
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled;
}

interface MemoryChallengeGameProps {
  cooldownMs: number;
  onRewardUpdate: () => void;
}

export const MemoryChallengeGame: React.FC<MemoryChallengeGameProps> = ({ cooldownMs, onRewardUpdate }) => {
  const [cards, setCards] = useState<CardState[]>(() => buildShuffledDeck());
  const [selected, setSelected] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [rewardMsg, setRewardMsg] = useState<string | null>(null);
  const [wonCoupon, setWonCoupon] = useState<Coupon | null>(null);
  const { notify } = useNotification();

  useEffect(() => {
    if (!started || completed) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [started, completed]);

  const handleCardClick = (uid: number) => {
    if (locked || completed) return;
    const card = cards.find((c) => c.uid === uid);
    if (!card || card.flipped || card.matched) return;

    if (!started) setStarted(true);
    soundFX.flip();

    const updated = cards.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    setCards(updated);

    const nextSelected = [...selected, uid];
    setSelected(nextSelected);

    if (nextSelected.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLocked(true);

      const [firstId, secondId] = nextSelected;
      const first = updated.find((c) => c.uid === firstId)!;
      const second = updated.find((c) => c.uid === secondId)!;

      if (first.key === second.key) {
        setTimeout(() => {
          soundFX.match();
          const matchedDeck = updated.map((c) =>
            c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
          );
          setCards(matchedDeck);
          setSelected([]);
          setLocked(false);

          if (matchedDeck.every((c) => c.matched)) {
            setCompleted(true);
            apiFetch<{ pointsEarned: number; coupon: Coupon | null; message: string }>(
              '/api/games/memory/complete',
              {
                method: 'POST',
                body: JSON.stringify({ moves: nextMoves, elapsedSeconds: seconds }),
              }
            )
              .then((res) => {
                setRewardMsg(res.message);
                setWonCoupon(res.coupon);
                if (res.pointsEarned > 0) {
                  soundFX.win();
                  onRewardUpdate();
                  notify('Memory Challenge Solved!', res.message, 'success');
                }
              })
              .catch(() => {});
          }
        }, 320);
      } else {
        setTimeout(() => {
          setCards((prev) =>
            prev.map((c) => (c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c))
          );
          setSelected([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const resetGame = () => {
    setCards(buildShuffledDeck());
    setSelected([]);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setCompleted(false);
    setLocked(false);
    setRewardMsg(null);
    setWonCoupon(null);
    soundFX.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 glass-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between text-sm font-mono">
          <span>Moves: <strong className="text-electric-400">{moves}</strong></span>
          <span>Time: <strong className="text-gold-400">{seconds}s</strong></span>
          <button onClick={resetGame} className="btn-secondary py-1.5 px-3 text-xs">
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          {cards.map((card) => {
            const revealed = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                onClick={() => handleCardClick(card.uid)}
                className="aspect-square perspective-1000 focus:outline-none"
                aria-label={`Memory card ${revealed ? card.label : 'hidden'}`}
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 preserve-3d ${
                    revealed ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl border border-silver-400/20 bg-gradient-to-br from-obsidian-800 to-obsidian-950 flex flex-col items-center justify-center hover:border-electric-400/50 transition-colors">
                    <span className="font-display text-lg sm:text-xl font-extrabold metallic-text">SCR</span>
                    <span className="text-[9px] font-mono text-electric-400/70 tracking-widest">MATCH</span>
                  </div>

                  {/* Card Front */}
                  <div
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border p-2 flex flex-col items-center justify-center bg-obsidian-900 ${
                      card.matched ? 'border-emerald-400/60 bg-emerald-950/30' : 'border-electric-400/50'
                    }`}
                  >
                    <img src={card.img} alt={card.label} className="w-4/5 h-4/5 object-contain" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-mono text-emerald-300">
          <Brain className="w-3.5 h-3.5" /> Game 3 • 3D Card Match
        </span>
        <h2 className="font-display text-2xl font-bold text-silver-100">SCR Memory Challenge</h2>
        <p className="text-sm text-silver-400 leading-relaxed">
          Flip and match all 8 pairs of flagship SCR products in as few moves and seconds as possible. Solve in 14 moves or fewer to win a 15% Demo Coupon!
        </p>

        {rewardMsg && (
          <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-4 space-y-2 text-sm text-emerald-200">
            <p className="font-semibold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-gold-400" /> {rewardMsg}
            </p>
            {wonCoupon && (
              <p className="font-mono text-gold-300">Coupon Code: <strong>{wonCoupon.code}</strong></p>
            )}
          </div>
        )}

        {cooldownMs > 0 && (
          <div className="rounded-xl border border-silver-400/20 bg-obsidian-900/80 p-3 text-xs font-mono text-silver-300">
            Reward Cooldown: {formatCooldown(cooldownMs)} (Replay anytime for fun!)
          </div>
        )}
      </div>
    </div>
  );
};
