import crypto from 'crypto';
import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';
import type { CouponRecord } from '../db/types.js';

export const gamesRouter = Router();

// Anti-abuse cooldown tracker for guests (logged-in users persist directly on UserRecord)
const guestCooldowns: Record<
  string,
  {
    lastSpinAt?: string;
    lastCatchAt?: string;
    lastMemoryAt?: string;
    lastDailyCheckin?: string;
    streakCount?: number;
    rewardPoints?: number;
  }
> = {};

const SPIN_COOLDOWN_MS = 12 * 60 * 60 * 1000; // 12 hours
const CATCH_COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2 hours
const MEMORY_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr() {
  return new Date(Date.now() - 86400000).toISOString().slice(0, 10);
}

function generateCouponCode(prefix: string, pct: number): string {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}${pct}-${rand}`;
}

gamesRouter.get('/status', async (req, res) => {
  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  const g = guestCooldowns[req.actorKey!] || {};

  const lastSpinAt = user ? user.lastSpinAt : g.lastSpinAt || null;
  const lastCatchAt = user ? user.lastCatchAt : g.lastCatchAt || null;
  const lastMemoryAt = user ? user.lastMemoryAt : g.lastMemoryAt || null;
  const lastDailyCheckin = user ? user.lastDailyCheckin : g.lastDailyCheckin || null;

  const now = Date.now();
  const spinRemainingMs = lastSpinAt ? Math.max(0, SPIN_COOLDOWN_MS - (now - new Date(lastSpinAt).getTime())) : 0;
  const catchRemainingMs = lastCatchAt ? Math.max(0, CATCH_COOLDOWN_MS - (now - new Date(lastCatchAt).getTime())) : 0;
  const memoryRemainingMs = lastMemoryAt ? Math.max(0, MEMORY_COOLDOWN_MS - (now - new Date(lastMemoryAt).getTime())) : 0;

  const myCoupons = db.coupons.filter(
    (c) => c.isActive && (c.ownerUserId === null || (user && c.ownerUserId === user.id) || c.ownerUserId === req.actorKey)
  );
  const rewardEvents = user ? db.rewardEvents.filter((e) => e.userId === user.id).slice(0, 20) : [];

  res.json({
    isAuthenticated: Boolean(user),
    rewardPoints: user ? user.rewardPoints : g.rewardPoints || 0,
    streakCount: user ? user.streakCount : g.streakCount || 0,
    canDailyCheckin: lastDailyCheckin !== getTodayStr(),
    cooldowns: {
      spinRemainingMs,
      catchRemainingMs,
      memoryRemainingMs,
    },
    coupons: myCoupons,
    rewardEvents,
  });
});

gamesRouter.post('/spin', async (req, res) => {
  const { usePoints = false } = (req.body || {}) as { usePoints?: boolean };
  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  const g = (guestCooldowns[req.actorKey!] ||= {});

  const lastSpinAt = user ? user.lastSpinAt : g.lastSpinAt || null;
  const now = Date.now();
  const remaining = lastSpinAt ? Math.max(0, SPIN_COOLDOWN_MS - (now - new Date(lastSpinAt).getTime())) : 0;

  if (remaining > 0) {
    if (usePoints && user && user.rewardPoints >= 300) {
      user.rewardPoints -= 300;
    } else {
      return res.status(429).json({
        error: 'Daily free spin cooldown active. Come back later or unlock a spin for 300 Reward Points.',
        remainingMs: remaining,
      });
    }
  }

  const slices = [
    { label: '5% OFF', discountPercent: 5, weight: 28 },
    { label: '10% OFF', discountPercent: 10, weight: 26 },
    { label: '15% OFF', discountPercent: 15, weight: 22 },
    { label: '20% OFF', discountPercent: 20, weight: 15 },
    { label: '25% OFF', discountPercent: 25, weight: 9 },
  ];

  const totalWeight = slices.reduce((s, x) => s + x.weight, 0);
  let roll = Math.random() * totalWeight;
  let winnerIndex = 0;
  for (let i = 0; i < slices.length; i++) {
    roll -= slices[i].weight;
    if (roll <= 0) {
      winnerIndex = i;
      break;
    }
  }
  const prize = slices[winnerIndex];
  const code = generateCouponCode('SCRSPIN', prize.discountPercent);
  const nowIso = new Date().toISOString();

  const coupon: CouponRecord = {
    code,
    title: `Spin Wheel Win — ${prize.discountPercent}% Demo Discount`,
    discountPercent: prize.discountPercent,
    minOrderInr: 499,
    maxDiscountInr: 4000,
    source: 'spin',
    ownerUserId: user ? user.id : req.actorKey!,
    isActive: true,
    usedBy: [],
    createdAt: nowIso,
  };

  db.coupons.unshift(coupon);
  if (user) {
    user.lastSpinAt = nowIso;
    user.rewardPoints += 50;
    db.rewardEvents.unshift({
      id: `rew-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      game: 'spin',
      points: 50,
      couponCode: code,
      description: `Won ${prize.label} Demo Coupon (${code}) + 50 pts`,
      createdAt: nowIso,
    });
  } else {
    g.lastSpinAt = nowIso;
    g.rewardPoints = (g.rewardPoints || 0) + 50;
  }

  await saveDb(db);
  res.json({
    winnerIndex,
    prize,
    coupon,
    pointsEarned: 50,
    totalPoints: user ? user.rewardPoints : g.rewardPoints || 50,
  });
});

gamesRouter.post('/catch/complete', async (req, res) => {
  const { score = 0, coinsCaught = 0 } = req.body as { score?: number; coinsCaught?: number };
  const clampedScore = Math.max(0, Math.min(2000, Math.floor(Number(score) || 0)));

  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  const g = (guestCooldowns[req.actorKey!] ||= {});

  const lastCatchAt = user ? user.lastCatchAt : g.lastCatchAt || null;
  const now = Date.now();
  const remaining = lastCatchAt ? Math.max(0, CATCH_COOLDOWN_MS - (now - new Date(lastCatchAt).getTime())) : 0;

  if (remaining > 0) {
    return res.json({
      cooldownActive: true,
      remainingMs: remaining,
      pointsEarned: 0,
      coupon: null,
      totalPoints: user ? user.rewardPoints : g.rewardPoints || 0,
      message: 'Practice run recorded! Reward points cooldown is currently active.',
    });
  }

  const pointsEarned = Math.max(20, Math.min(350, Math.round(clampedScore / 2)));
  const nowIso = new Date().toISOString();
  let bonusCoupon: CouponRecord | null = null;

  if (clampedScore >= 180) {
    const pct = clampedScore >= 350 ? 15 : 10;
    const code = generateCouponCode('SCRCOIN', pct);
    bonusCoupon = {
      code,
      title: `Catch the Coins High-Score — ${pct}% Demo Off`,
      discountPercent: pct,
      minOrderInr: 799,
      maxDiscountInr: 3000,
      source: 'catch',
      ownerUserId: user ? user.id : req.actorKey!,
      isActive: true,
      usedBy: [],
      createdAt: nowIso,
    };
    db.coupons.unshift(bonusCoupon);
  }

  if (user) {
    user.lastCatchAt = nowIso;
    user.rewardPoints += pointsEarned;
    db.rewardEvents.unshift({
      id: `rew-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      game: 'catch',
      points: pointsEarned,
      couponCode: bonusCoupon?.code || null,
      description: `Catch the Coins (Score ${clampedScore}, ${coinsCaught} coins)`,
      createdAt: nowIso,
    });
  } else {
    g.lastCatchAt = nowIso;
    g.rewardPoints = (g.rewardPoints || 0) + pointsEarned;
  }

  await saveDb(db);
  res.json({
    cooldownActive: false,
    pointsEarned,
    coupon: bonusCoupon,
    totalPoints: user ? user.rewardPoints : g.rewardPoints || pointsEarned,
    message: bonusCoupon
      ? `Incredible! Earned ${pointsEarned} pts & unlocked ${bonusCoupon.code}!`
      : `Great run! Earned ${pointsEarned} Demo Reward Points.`,
  });
});

gamesRouter.post('/memory/complete', async (req, res) => {
  const { moves = 16, elapsedSeconds = 45 } = req.body as { moves?: number; elapsedSeconds?: number };
  const safeMoves = Math.max(8, Math.min(100, Math.floor(Number(moves) || 16)));
  const safeSec = Math.max(5, Math.min(600, Math.floor(Number(elapsedSeconds) || 45)));

  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  const g = (guestCooldowns[req.actorKey!] ||= {});

  const lastMemoryAt = user ? user.lastMemoryAt : g.lastMemoryAt || null;
  const now = Date.now();
  const remaining = lastMemoryAt ? Math.max(0, MEMORY_COOLDOWN_MS - (now - new Date(lastMemoryAt).getTime())) : 0;

  if (remaining > 0) {
    return res.json({
      cooldownActive: true,
      remainingMs: remaining,
      pointsEarned: 0,
      coupon: null,
      totalPoints: user ? user.rewardPoints : g.rewardPoints || 0,
      message: 'Memory puzzle solved! Reward cooldown is currently active.',
    });
  }

  const speedBonus = Math.max(0, 120 - safeSec);
  const efficiencyBonus = Math.max(20, (28 - safeMoves) * 10);
  const pointsEarned = Math.max(60, Math.min(400, 80 + speedBonus + efficiencyBonus));
  const nowIso = new Date().toISOString();

  const pct = safeMoves <= 14 ? 15 : 10;
  const code = generateCouponCode('SCRMEM', pct);
  const coupon: CouponRecord = {
    code,
    title: `Memory Master — ${pct}% Demo Off`,
    discountPercent: pct,
    minOrderInr: 699,
    maxDiscountInr: 3500,
    source: 'memory',
    ownerUserId: user ? user.id : req.actorKey!,
    isActive: true,
    usedBy: [],
    createdAt: nowIso,
  };

  db.coupons.unshift(coupon);

  if (user) {
    user.lastMemoryAt = nowIso;
    user.rewardPoints += pointsEarned;
    db.rewardEvents.unshift({
      id: `rew-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      game: 'memory',
      points: pointsEarned,
      couponCode: code,
      description: `Memory Challenge solved in ${safeMoves} moves (${safeSec}s)`,
      createdAt: nowIso,
    });
  } else {
    g.lastMemoryAt = nowIso;
    g.rewardPoints = (g.rewardPoints || 0) + pointsEarned;
  }

  await saveDb(db);
  res.json({
    cooldownActive: false,
    pointsEarned,
    coupon,
    totalPoints: user ? user.rewardPoints : g.rewardPoints || pointsEarned,
    message: `Memory Master! Earned ${pointsEarned} pts & ${code} (${pct}% Demo Off).`,
  });
});

gamesRouter.post('/daily/checkin', async (req, res) => {
  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  const g = (guestCooldowns[req.actorKey!] ||= {});

  const today = getTodayStr();
  const yesterday = getYesterdayStr();
  const lastCheckin = user ? user.lastDailyCheckin : g.lastDailyCheckin || null;

  if (lastCheckin === today) {
    return res.status(409).json({ error: 'Today’s daily reward has already been claimed! Come back tomorrow.' });
  }

  const prevStreak = user ? user.streakCount : g.streakCount || 0;
  const nextStreak = lastCheckin === yesterday ? (prevStreak % 7) + 1 : 1;

  const dailyLadder = [50, 75, 100, 150, 200, 300, 500];
  const pointsEarned = dailyLadder[nextStreak - 1] || 100;
  const nowIso = new Date().toISOString();

  let coupon: CouponRecord | null = null;
  if (nextStreak === 7 || nextStreak === 3) {
    const pct = nextStreak === 7 ? 25 : 10;
    const code = generateCouponCode('SCRDAY', pct);
    coupon = {
      code,
      title: `Day ${nextStreak} Streak Milestone — ${pct}% Demo Off`,
      discountPercent: pct,
      minOrderInr: 499,
      maxDiscountInr: 5000,
      source: 'daily',
      ownerUserId: user ? user.id : req.actorKey!,
      isActive: true,
      usedBy: [],
      createdAt: nowIso,
    };
    db.coupons.unshift(coupon);
  }

  if (user) {
    user.lastDailyCheckin = today;
    user.streakCount = nextStreak;
    user.rewardPoints += pointsEarned;
    db.rewardEvents.unshift({
      id: `rew-${crypto.randomUUID().slice(0, 8)}`,
      userId: user.id,
      game: 'daily',
      points: pointsEarned,
      couponCode: coupon?.code || null,
      description: `Day ${nextStreak} Daily Check-In Streak`,
      createdAt: nowIso,
    });
  } else {
    g.lastDailyCheckin = today;
    g.streakCount = nextStreak;
    g.rewardPoints = (g.rewardPoints || 0) + pointsEarned;
  }

  await saveDb(db);
  res.json({
    streakCount: nextStreak,
    pointsEarned,
    coupon,
    totalPoints: user ? user.rewardPoints : g.rewardPoints || pointsEarned,
  });
});

gamesRouter.post('/redeem', async (req, res) => {
  const { tier } = req.body as { tier?: '15' | '25' };
  const db = await getDb();
  const user = req.user ? db.users.find((u) => u.id === req.user!.userId) : null;
  if (!user) {
    return res.status(401).json({ error: 'Please sign in (or use Demo Customer) to redeem Reward Points.' });
  }

  const cost = tier === '25' ? 900 : 500;
  const pct = tier === '25' ? 25 : 15;

  if (user.rewardPoints < cost) {
    return res.status(400).json({ error: `Need ${cost} Reward Points to unlock this ${pct}% Demo Coupon.` });
  }

  user.rewardPoints -= cost;
  const code = generateCouponCode('SCRPTS', pct);
  const nowIso = new Date().toISOString();
  const coupon: CouponRecord = {
    code,
    title: `Points Redeemed — ${pct}% Demo Off`,
    discountPercent: pct,
    minOrderInr: 999,
    maxDiscountInr: 6000,
    source: 'daily',
    ownerUserId: user.id,
    isActive: true,
    usedBy: [],
    createdAt: nowIso,
  };

  db.coupons.unshift(coupon);
  db.rewardEvents.unshift({
    id: `rew-${crypto.randomUUID().slice(0, 8)}`,
    userId: user.id,
    game: 'redeem',
    points: -cost,
    couponCode: code,
    description: `Redeemed ${cost} pts for ${pct}% Demo Coupon (${code})`,
    createdAt: nowIso,
  });

  await saveDb(db);
  res.json({ coupon, totalPoints: user.rewardPoints });
});
