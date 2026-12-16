import crypto from 'crypto';
import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';

export const productsRouter = Router();

productsRouter.get('/categories', async (_req, res) => {
  const db = await getDb();
  const counts: Record<string, number> = {};
  for (const p of db.products) {
    counts[p.categorySlug] = (counts[p.categorySlug] || 0) + 1;
  }
  const enriched = db.categories.map((c) => ({
    ...c,
    productCount: counts[c.slug] || 0,
  }));
  res.json({ categories: enriched });
});

productsRouter.get('/products', async (req, res) => {
  const db = await getDb();
  const {
    q = '',
    category = '',
    subcategory = '',
    segment = '',
    brand = '',
    minPrice,
    maxPrice,
    minRating,
    minDiscount,
    trending,
    flashSale,
    sort = 'popular',
  } = req.query as Record<string, string | undefined>;

  let list = [...db.products];

  if (q && q.trim()) {
    const term = q.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.categorySlug.toLowerCase().includes(term) ||
        p.subcategory.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  if (category && category !== 'all') {
    list = list.filter((p) => p.categorySlug === category);
  }

  if (subcategory && subcategory !== 'all') {
    list = list.filter((p) => p.subcategory.toLowerCase() === subcategory.toLowerCase());
  }

  if (segment && segment !== 'all') {
    list = list.filter((p) => p.segment?.toLowerCase() === segment.toLowerCase());
  }

  if (brand && brand !== 'all') {
    list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
  }

  if (minPrice) {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) list = list.filter((p) => p.finalPriceInr >= min);
  }

  if (maxPrice) {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) list = list.filter((p) => p.finalPriceInr <= max);
  }

  if (minRating) {
    const r = Number(minRating);
    if (!Number.isNaN(r)) list = list.filter((p) => p.rating >= r);
  }

  if (minDiscount) {
    const d = Number(minDiscount);
    if (!Number.isNaN(d)) list = list.filter((p) => p.discountPercent >= d);
  }

  if (trending === 'true') {
    list = list.filter((p) => p.isTrending);
  }

  if (flashSale === 'true') {
    list = list.filter((p) => p.isFlashSale);
  }

  switch (sort) {
    case 'price_asc':
      list.sort((a, b) => a.finalPriceInr - b.finalPriceInr);
      break;
    case 'price_desc':
      list.sort((a, b) => b.finalPriceInr - a.finalPriceInr);
      break;
    case 'newest':
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'discount':
      list.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    case 'popular':
    default:
      list.sort((a, b) => b.rating * b.reviewCount - a.rating * a.reviewCount);
      break;
  }

  const brands = Array.from(new Set(list.map((p) => p.brand))).sort();
  res.json({ products: list, total: list.length, brands });
});

productsRouter.get('/products/suggestions', async (req, res) => {
  const q = ((req.query.q as string) || '').trim().toLowerCase();
  if (!q) return res.json({ suggestions: [] });
  const db = await getDb();
  const matches = db.products
    .filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.subcategory.toLowerCase().includes(q)
    )
    .slice(0, 7)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      categorySlug: p.categorySlug,
      subcategory: p.subcategory,
      finalPriceInr: p.finalPriceInr,
      image: p.images[0],
    }));
  res.json({ suggestions: matches });
});

productsRouter.get('/products/:id', async (req, res) => {
  const db = await getDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found.' });
  }

  const reviews = db.reviews.filter((r) => r.productId === product.id);
  const similar = db.products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .sort((a, b) => (a.subcategory === product.subcategory ? -1 : 1) - (b.subcategory === product.subcategory ? -1 : 1))
    .slice(0, 4);

  res.json({ product, reviews, similar });
});

productsRouter.post('/products/:id/reviews', async (req, res) => {
  const { userName, rating, comment } = req.body as {
    userName?: string;
    rating?: number;
    comment?: string;
  };
  if (!comment?.trim() || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating (1-5) and comment are required.' });
  }

  const db = await getDb();
  const product = db.products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const review: import('../db/types.js').ReviewRecord = {
    id: `rev-${crypto.randomUUID().slice(0, 8)}`,
    productId: product.id,
    userId: req.user?.userId || null,
    userName: userName?.trim() || 'SCR Verified Shopper',
    rating: Math.round(rating),
    comment: comment.trim(),
    createdAt: new Date().toISOString(),
  };

  db.reviews.unshift(review);
  const productReviews = db.reviews.filter((r) => r.productId === product.id);
  const avg = productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length;
  product.rating = Number(avg.toFixed(1));
  product.reviewCount = Math.max(product.reviewCount + 1, productReviews.length);

  await saveDb(db);
  res.status(201).json({ review, product });
});
