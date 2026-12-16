import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';
import type { CartRecord, CouponRecord, DatabaseSchema } from '../db/types.js';

export const cartRouter = Router();

export function computeCartSummary(db: DatabaseSchema, cart: CartRecord, deliveryOption: 'standard' | 'express' = 'standard') {
  const hydratedItems = cart.items
    .map((ci) => {
      const product = db.products.find((p) => p.id === ci.productId);
      if (!product) return null;
      return {
        productId: product.id,
        quantity: Math.min(ci.quantity, Math.max(1, product.stock)),
        product,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  let subtotalInr = 0;
  let discountedSubtotalInr = 0;

  for (const item of hydratedItems) {
    subtotalInr += item.product.priceInr * item.quantity;
    discountedSubtotalInr += item.product.finalPriceInr * item.quantity;
  }

  const productDiscountInr = subtotalInr - discountedSubtotalInr;

  let appliedCouponObj: CouponRecord | null = null;
  let couponDiscountInr = 0;
  let couponError: string | null = null;

  if (cart.appliedCoupon && hydratedItems.length > 0) {
    const code = cart.appliedCoupon.toUpperCase();
    const found = db.coupons.find((c) => c.code.toUpperCase() === code && c.isActive);
    if (!found) {
      couponError = 'Coupon is invalid or expired.';
    } else if (discountedSubtotalInr < found.minOrderInr) {
      couponError = `Minimum order of ₹${found.minOrderInr.toLocaleString('en-IN')} required for ${found.code}.`;
    } else {
      appliedCouponObj = found;
      const rawDiscount = Math.round((discountedSubtotalInr * found.discountPercent) / 100);
      couponDiscountInr = found.maxDiscountInr ? Math.min(rawDiscount, found.maxDiscountInr) : rawDiscount;
    }
  }

  const baseDelivery = hydratedItems.length === 0 ? 0 : discountedSubtotalInr >= 999 ? 0 : 79;
  const deliveryChargeInr = hydratedItems.length === 0 ? 0 : deliveryOption === 'express' ? 99 : baseDelivery;
  const totalInr = Math.max(0, discountedSubtotalInr - couponDiscountInr + deliveryChargeInr);
  const totalSavingsInr = productDiscountInr + couponDiscountInr;

  return {
    items: hydratedItems,
    appliedCoupon: appliedCouponObj ? appliedCouponObj.code : null,
    couponDetails: appliedCouponObj,
    couponError,
    subtotalInr,
    productDiscountInr,
    discountedSubtotalInr,
    couponDiscountInr,
    deliveryChargeInr,
    totalInr,
    totalSavingsInr,
    itemCount: hydratedItems.reduce((sum, i) => sum + i.quantity, 0),
  };
}

function getOrCreateCart(db: DatabaseSchema, actorKey: string): CartRecord {
  if (!db.carts[actorKey]) {
    db.carts[actorKey] = {
      actorKey,
      items: [],
      appliedCoupon: null,
      updatedAt: new Date().toISOString(),
    };
  }
  return db.carts[actorKey];
}

cartRouter.get('/', async (req, res) => {
  const db = await getDb();
  const cart = getOrCreateCart(db, req.actorKey!);
  res.json(computeCartSummary(db, cart));
});

cartRouter.post('/items', async (req, res) => {
  const { productId, quantity = 1 } = req.body as { productId?: string; quantity?: number };
  if (!productId) return res.status(400).json({ error: 'productId is required.' });

  const db = await getDb();
  const product = db.products.find((p) => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  if (product.stock <= 0) return res.status(400).json({ error: 'Product is currently out of stock.' });

  const cart = getOrCreateCart(db, req.actorKey!);
  const existing = cart.items.find((i) => i.productId === productId);
  const qtyToAdd = Math.max(1, Math.min(20, Number(quantity) || 1));

  if (existing) {
    existing.quantity = Math.min(product.stock, existing.quantity + qtyToAdd);
  } else {
    cart.items.push({ productId, quantity: Math.min(product.stock, qtyToAdd) });
  }
  cart.updatedAt = new Date().toISOString();

  await saveDb(db);
  res.json(computeCartSummary(db, cart));
});

cartRouter.patch('/items/:productId', async (req, res) => {
  const { quantity } = req.body as { quantity?: number };
  const qty = Number(quantity);
  if (Number.isNaN(qty)) return res.status(400).json({ error: 'Valid quantity is required.' });

  const db = await getDb();
  const cart = getOrCreateCart(db, req.actorKey!);

  if (qty <= 0) {
    cart.items = cart.items.filter((i) => i.productId !== req.params.productId);
  } else {
    const product = db.products.find((p) => p.id === req.params.productId);
    const maxStock = product ? product.stock : 20;
    const item = cart.items.find((i) => i.productId === req.params.productId);
    if (item) {
      item.quantity = Math.min(maxStock, Math.max(1, Math.floor(qty)));
    }
  }
  cart.updatedAt = new Date().toISOString();

  await saveDb(db);
  res.json(computeCartSummary(db, cart));
});

cartRouter.delete('/items/:productId', async (req, res) => {
  const db = await getDb();
  const cart = getOrCreateCart(db, req.actorKey!);
  cart.items = cart.items.filter((i) => i.productId !== req.params.productId);
  cart.updatedAt = new Date().toISOString();
  await saveDb(db);
  res.json(computeCartSummary(db, cart));
});

cartRouter.delete('/', async (req, res) => {
  const db = await getDb();
  const cart = getOrCreateCart(db, req.actorKey!);
  cart.items = [];
  cart.appliedCoupon = null;
  cart.updatedAt = new Date().toISOString();
  await saveDb(db);
  res.json(computeCartSummary(db, cart));
});

cartRouter.post('/coupon', async (req, res) => {
  const { code } = req.body as { code?: string | null };
  const db = await getDb();
  const cart = getOrCreateCart(db, req.actorKey!);

  if (!code || !code.trim()) {
    cart.appliedCoupon = null;
    cart.updatedAt = new Date().toISOString();
    await saveDb(db);
    return res.json(computeCartSummary(db, cart));
  }

  const normalized = code.trim().toUpperCase();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized && c.isActive);
  if (!coupon) {
    return res.status(404).json({ error: `Coupon "${normalized}" is invalid or inactive.` });
  }
  if (coupon.ownerUserId && req.user?.userId && coupon.ownerUserId !== req.user.userId) {
    return res.status(403).json({ error: 'This reward coupon belongs to another account.' });
  }

  cart.appliedCoupon = coupon.code;
  const summary = computeCartSummary(db, cart);
  if (summary.couponError) {
    cart.appliedCoupon = null;
    await saveDb(db);
    return res.status(400).json({ error: summary.couponError });
  }

  cart.updatedAt = new Date().toISOString();
  await saveDb(db);
  res.json(summary);
});
