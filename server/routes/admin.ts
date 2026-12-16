import crypto from 'crypto';
import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';
import { requireAdmin } from '../middleware/auth.js';
import { sanitizeUser } from './auth.js';
import type { CouponRecord, OrderRecord, ProductRecord } from '../db/types.js';

export const adminRouter = Router();

// All admin routes strictly require authenticated admin role
adminRouter.use(requireAdmin);

adminRouter.get('/analytics', async (_req, res) => {
  const db = await getDb();
  const totalRevenue = db.orders.reduce((sum, o) => sum + o.totalInr, 0);
  const totalOrders = db.orders.length;
  const totalProducts = db.products.length;
  const totalUsers = db.users.length;
  const lowStockCount = db.products.filter((p) => p.stock <= 10).length;

  const categoryBreakdown = db.categories.map((cat) => {
    const prodCount = db.products.filter((p) => p.categorySlug === cat.slug).length;
    const catRevenue = db.orders.reduce((sum, o) => {
      return (
        sum +
        o.items.reduce((isum, item) => {
          const p = db.products.find((pr) => pr.id === item.productId);
          return p?.categorySlug === cat.slug ? isum + item.finalPriceInr * item.quantity : isum;
        }, 0)
      );
    }, 0);
    return {
      slug: cat.slug,
      name: cat.name,
      productCount: prodCount,
      revenueInr: catRevenue,
      accentColor: cat.accentColor,
    };
  });

  res.json({
    metrics: {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalUsers,
      lowStockCount,
      activeCoupons: db.coupons.filter((c) => c.isActive).length,
    },
    categoryBreakdown,
    recentOrders: db.orders.slice(0, 8),
  });
});

adminRouter.post('/products', async (req, res) => {
  const {
    name,
    brand,
    categorySlug,
    subcategory,
    segment,
    description,
    priceInr,
    discountPercent = 0,
    images = [],
    stock = 20,
    isTrending = false,
    isFlashSale = false,
    specifications = {},
  } = req.body;

  if (!name?.trim() || !brand?.trim() || !categorySlug || !subcategory || !priceInr) {
    return res.status(400).json({ error: 'Name, brand, category, subcategory, and priceInr are required.' });
  }

  const db = await getDb();
  const price = Math.max(1, Number(priceInr));
  const disc = Math.max(0, Math.min(90, Number(discountPercent) || 0));

  const newProduct: ProductRecord = {
    id: `prd-${crypto.randomUUID().slice(0, 8)}`,
    sku: `SCR-ADM-${Math.floor(1000 + Math.random() * 8999)}`,
    name: name.trim(),
    brand: brand.trim(),
    categorySlug,
    subcategory,
    segment: segment || undefined,
    description: description?.trim() || `${name} by ${brand}. [Demo Catalog Sample Data]`,
    priceInr: price,
    discountPercent: disc,
    finalPriceInr: Math.round(price * (1 - disc / 100)),
    images:
      Array.isArray(images) && images.length > 0
        ? images
        : ['https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp'],
    rating: 4.7,
    reviewCount: 1,
    stock: Math.max(0, Number(stock) || 0),
    isTrending: Boolean(isTrending),
    isFlashSale: Boolean(isFlashSale),
    specifications,
    createdAt: new Date().toISOString(),
  };

  db.products.unshift(newProduct);
  await saveDb(db);
  res.status(201).json({ product: newProduct });
});

adminRouter.patch('/products/:id', async (req, res) => {
  const db = await getDb();
  const prod = db.products.find((p) => p.id === req.params.id);
  if (!prod) return res.status(404).json({ error: 'Product not found.' });

  const fields = req.body;
  if (fields.name !== undefined) prod.name = String(fields.name).trim();
  if (fields.brand !== undefined) prod.brand = String(fields.brand).trim();
  if (fields.categorySlug !== undefined) prod.categorySlug = fields.categorySlug;
  if (fields.subcategory !== undefined) prod.subcategory = fields.subcategory;
  if (fields.description !== undefined) prod.description = String(fields.description);
  if (fields.priceInr !== undefined) prod.priceInr = Math.max(1, Number(fields.priceInr));
  if (fields.discountPercent !== undefined) prod.discountPercent = Math.max(0, Math.min(90, Number(fields.discountPercent)));
  if (fields.stock !== undefined) prod.stock = Math.max(0, Number(fields.stock));
  if (fields.isTrending !== undefined) prod.isTrending = Boolean(fields.isTrending);
  if (fields.isFlashSale !== undefined) prod.isFlashSale = Boolean(fields.isFlashSale);
  if (Array.isArray(fields.images) && fields.images.length > 0) prod.images = fields.images;

  prod.finalPriceInr = Math.round(prod.priceInr * (1 - prod.discountPercent / 100));

  await saveDb(db);
  res.json({ product: prod });
});

adminRouter.delete('/products/:id', async (req, res) => {
  const db = await getDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' });

  db.products.splice(idx, 1);
  await saveDb(db);
  res.json({ deleted: true });
});

adminRouter.post('/categories/:slug/subcategories', async (req, res) => {
  const { subcategory } = req.body as { subcategory?: string };
  if (!subcategory?.trim()) return res.status(400).json({ error: 'Subcategory name is required.' });

  const db = await getDb();
  const cat = db.categories.find((c) => c.slug === req.params.slug);
  if (!cat) return res.status(404).json({ error: 'Category not found.' });

  if (!cat.subcategories.includes(subcategory.trim())) {
    cat.subcategories.push(subcategory.trim());
    await saveDb(db);
  }
  res.json({ category: cat });
});

adminRouter.get('/orders', async (_req, res) => {
  const db = await getDb();
  res.json({ orders: db.orders });
});

adminRouter.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body as { status?: OrderRecord['orderStatus'] };
  const validStatuses: OrderRecord['orderStatus'][] = [
    'Processing',
    'Packed',
    'Shipped',
    'Out for Delivery',
    'Delivered',
    'Cancelled',
  ];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Valid order status is required.' });
  }

  const db = await getDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  order.orderStatus = status;
  order.timeline.push({
    status,
    timestamp: new Date().toISOString(),
    note: `Order status updated to ${status} by SCR Admin.`,
  });

  await saveDb(db);
  res.json({ order });
});

adminRouter.get('/coupons', async (_req, res) => {
  const db = await getDb();
  res.json({ coupons: db.coupons });
});

adminRouter.post('/coupons', async (req, res) => {
  const { code, title, discountPercent, minOrderInr = 0, maxDiscountInr = null } = req.body;
  if (!code?.trim() || !discountPercent) {
    return res.status(400).json({ error: 'Code and discountPercent are required.' });
  }
  const db = await getDb();
  const normalized = code.trim().toUpperCase();
  if (db.coupons.some((c) => c.code.toUpperCase() === normalized)) {
    return res.status(409).json({ error: 'Coupon code already exists.' });
  }

  const coupon: CouponRecord = {
    code: normalized,
    title: title?.trim() || `${discountPercent}% Admin Promo`,
    discountPercent: Math.max(1, Math.min(80, Number(discountPercent))),
    minOrderInr: Math.max(0, Number(minOrderInr) || 0),
    maxDiscountInr: maxDiscountInr ? Number(maxDiscountInr) : null,
    source: 'admin',
    ownerUserId: null,
    isActive: true,
    usedBy: [],
    createdAt: new Date().toISOString(),
  };

  db.coupons.unshift(coupon);
  await saveDb(db);
  res.status(201).json({ coupon });
});

adminRouter.patch('/coupons/:code/toggle', async (req, res) => {
  const db = await getDb();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === req.params.code.toUpperCase());
  if (!coupon) return res.status(404).json({ error: 'Coupon not found.' });

  coupon.isActive = !coupon.isActive;
  await saveDb(db);
  res.json({ coupon });
});

adminRouter.delete('/coupons/:code', async (req, res) => {
  const db = await getDb();
  const idx = db.coupons.findIndex((c) => c.code.toUpperCase() === req.params.code.toUpperCase());
  if (idx === -1) return res.status(404).json({ error: 'Coupon not found.' });

  db.coupons.splice(idx, 1);
  await saveDb(db);
  res.json({ deleted: true });
});

adminRouter.get('/users', async (_req, res) => {
  const db = await getDb();
  res.json({ users: db.users.map(sanitizeUser) });
});
