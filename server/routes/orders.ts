import crypto from 'crypto';
import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';
import { computeCartSummary } from './cart.js';
import type { OrderRecord } from '../db/types.js';

export const ordersRouter = Router();

ordersRouter.get('/', async (req, res) => {
  const db = await getDb();
  const orders = db.orders.filter((o) =>
    req.user ? o.userId === req.user.userId || o.actorKey === req.actorKey : o.actorKey === req.actorKey
  );
  res.json({ orders });
});

ordersRouter.get('/:id', async (req, res) => {
  const db = await getDb();
  const order = db.orders.find((o) => o.id.toUpperCase() === req.params.id.toUpperCase());
  if (!order) {
    return res.status(404).json({ error: 'Demo order ID not found.' });
  }
  res.json({ order });
});

ordersRouter.post('/checkout', async (req, res) => {
  const {
    customerName,
    email,
    phone,
    street,
    city,
    state,
    pinCode,
    deliveryOption = 'standard',
    paymentMethod = 'demo_upi',
  } = req.body as {
    customerName?: string;
    email?: string;
    phone?: string;
    street?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    deliveryOption?: 'standard' | 'express';
    paymentMethod?: 'demo_upi' | 'demo_card' | 'cod_sim' | 'demo_wallet';
  };

  if (!customerName?.trim() || !email?.trim() || !phone?.trim() || !street?.trim() || !city?.trim() || !state?.trim() || !pinCode?.trim()) {
    return res.status(400).json({ error: 'All shipping contact and address fields are required.' });
  }

  const db = await getDb();
  const cart = db.carts[req.actorKey!];
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ error: 'Your shopping cart is empty.' });
  }

  const summary = computeCartSummary(db, cart, deliveryOption === 'express' ? 'express' : 'standard');
  if (summary.items.length === 0) {
    return res.status(400).json({ error: 'No valid products in cart.' });
  }

  // If paying via demo_wallet and logged in, check demo wallet balance (or allow demo top-up)
  if (paymentMethod === 'demo_wallet' && req.user) {
    const user = db.users.find((u) => u.id === req.user!.userId);
    if (user) {
      user.demoWalletBalance = Math.max(0, user.demoWalletBalance - summary.totalInr);
    }
  }

  // Update stock
  for (const item of summary.items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }

  // Award bonus demo reward points on demo checkout
  if (req.user) {
    const user = db.users.find((u) => u.id === req.user!.userId);
    if (user) {
      const earnedPts = Math.max(25, Math.min(500, Math.round(summary.totalInr / 100)));
      user.rewardPoints += earnedPts;
      db.rewardEvents.unshift({
        id: `rew-${crypto.randomUUID().slice(0, 8)}`,
        userId: user.id,
        game: 'daily',
        points: earnedPts,
        couponCode: null,
        description: `Demo Order Purchase Bonus`,
        createdAt: new Date().toISOString(),
      });
    }
  }

  const now = new Date().toISOString();
  const randomDigits = Math.floor(10000 + Math.random() * 89999);
  const orderId = `SCR-2026-${randomDigits}`;

  const paymentLabels: Record<string, string> = {
    demo_upi: 'Demo UPI Simulation',
    demo_card: 'Demo Card Simulation (No Real Charge)',
    cod_sim: 'Cash on Delivery Simulation',
    demo_wallet: 'SCR Demo Wallet',
  };

  const order: OrderRecord = {
    id: orderId,
    userId: req.user?.userId || null,
    actorKey: req.actorKey!,
    customerName: customerName.trim(),
    email: email.trim(),
    phone: phone.trim(),
    shippingAddress: {
      street: street.trim(),
      city: city.trim(),
      state: state.trim(),
      pinCode: pinCode.trim(),
    },
    deliveryOption: deliveryOption === 'express' ? 'express' : 'standard',
    paymentMethod,
    paymentStatus: paymentMethod === 'cod_sim' ? 'DEMO_COD_CONFIRMED' : 'DEMO_PAID',
    orderStatus: 'Processing',
    items: summary.items.map((i) => ({
      productId: i.productId,
      name: i.product.name,
      brand: i.product.brand,
      image: i.product.images[0],
      priceInr: i.product.priceInr,
      discountPercent: i.product.discountPercent,
      finalPriceInr: i.product.finalPriceInr,
      quantity: i.quantity,
    })),
    subtotalInr: summary.subtotalInr,
    productDiscountInr: summary.productDiscountInr,
    couponCode: summary.appliedCoupon,
    couponDiscountInr: summary.couponDiscountInr,
    deliveryChargeInr: summary.deliveryChargeInr,
    totalInr: summary.totalInr,
    totalSavingsInr: summary.totalSavingsInr,
    timeline: [
      {
        status: 'Order Placed (Demo)',
        timestamp: now,
        note: `DEMO PAYMENT SUCCESSFUL via ${paymentLabels[paymentMethod] || paymentMethod}. No real money charged.`,
      },
      {
        status: 'Processing',
        timestamp: now,
        note: 'Order received by SCR Demo Fulfillment System.',
      },
    ],
    createdAt: now,
  };

  db.orders.unshift(order);
  // Clear cart
  cart.items = [];
  cart.appliedCoupon = null;
  cart.updatedAt = now;

  await saveDb(db);
  res.status(201).json({ order, message: 'DEMO PAYMENT SUCCESSFUL' });
});
