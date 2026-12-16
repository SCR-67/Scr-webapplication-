import crypto from 'crypto';
import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';
import { hashPassword, requireAuth, signToken, verifyPassword } from '../middleware/auth.js';
import type { UserRecord } from '../db/types.js';

export const authRouter = Router();

export function sanitizeUser(user: UserRecord) {
  const { passwordHash: _ph, ...safe } = user;
  return safe;
}

authRouter.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body as {
    name?: string;
    email?: string;
    password?: string;
    phone?: string;
  };

  if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, valid email, and password (min 6 characters) are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const newUser: UserRecord = {
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    role: 'customer',
    phone: phone?.trim() || '',
    rewardPoints: 150, // Welcome bonus
    demoWalletBalance: 2500,
    streakCount: 0,
    lastDailyCheckin: null,
    lastSpinAt: null,
    lastCatchAt: null,
    lastMemoryAt: null,
    addresses: [],
    createdAt: new Date().toISOString(),
  };

  db.users.push(newUser);
  db.rewardEvents.unshift({
    id: `rew-${crypto.randomUUID().slice(0, 8)}`,
    userId: newUser.id,
    game: 'daily',
    points: 150,
    couponCode: null,
    description: 'New Member Registration Welcome Bonus',
    createdAt: new Date().toISOString(),
  });

  await saveDb(db);

  const token = signToken({ userId: newUser.id, email: newUser.email, role: newUser.role });
  res.status(201).json({ token, user: sanitizeUser(newUser) });
});

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };
  if (!email?.trim() || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const db = await getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  res.json({ token, user: sanitizeUser(user) });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const db = await getDb();
  const user = db.users.find((u) => u.id === req.user!.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }
  const coupons = db.coupons.filter(
    (c) => c.isActive && (c.ownerUserId === null || c.ownerUserId === user.id)
  );
  const rewardEvents = db.rewardEvents
    .filter((e) => e.userId === user.id)
    .slice(0, 25);

  res.json({ user: sanitizeUser(user), coupons, rewardEvents });
});

authRouter.patch('/profile', requireAuth, async (req, res) => {
  const { name, phone } = req.body as { name?: string; phone?: string };
  const db = await getDb();
  const user = db.users.find((u) => u.id === req.user!.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  if (name?.trim()) user.name = name.trim();
  if (typeof phone === 'string') user.phone = phone.trim();

  await saveDb(db);
  res.json({ user: sanitizeUser(user) });
});

authRouter.post('/addresses', requireAuth, async (req, res) => {
  const { label, fullName, phone, street, city, state, pinCode, isDefault } = req.body;
  if (!fullName || !phone || !street || !city || !state || !pinCode) {
    return res.status(400).json({ error: 'All address fields are required.' });
  }

  const db = await getDb();
  const user = db.users.find((u) => u.id === req.user!.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  if (isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  const addr = {
    id: `addr-${crypto.randomUUID().slice(0, 8)}`,
    label: label || 'Home',
    fullName,
    phone,
    street,
    city,
    state,
    pinCode,
    isDefault: Boolean(isDefault || user.addresses.length === 0),
  };

  user.addresses.push(addr);
  await saveDb(db);
  res.status(201).json({ addresses: user.addresses });
});

authRouter.delete('/addresses/:id', requireAuth, async (req, res) => {
  const db = await getDb();
  const user = db.users.find((u) => u.id === req.user!.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });

  user.addresses = user.addresses.filter((a) => a.id !== req.params.id);
  await saveDb(db);
  res.json({ addresses: user.addresses });
});
