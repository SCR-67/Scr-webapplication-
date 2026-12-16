import { Router } from 'express';
import { getDb, saveDb } from '../db/store.js';

export const wishlistRouter = Router();

wishlistRouter.get('/', async (req, res) => {
  const db = await getDb();
  const wl = db.wishlists[req.actorKey!] || { actorKey: req.actorKey!, productIds: [], updatedAt: new Date().toISOString() };
  const products = db.products.filter((p) => wl.productIds.includes(p.id));
  res.json({ productIds: wl.productIds, products });
});

wishlistRouter.post('/toggle', async (req, res) => {
  const { productId } = req.body as { productId?: string };
  if (!productId) return res.status(400).json({ error: 'productId is required.' });

  const db = await getDb();
  const exists = db.products.some((p) => p.id === productId);
  if (!exists) return res.status(404).json({ error: 'Product not found.' });

  if (!db.wishlists[req.actorKey!]) {
    db.wishlists[req.actorKey!] = {
      actorKey: req.actorKey!,
      productIds: [],
      updatedAt: new Date().toISOString(),
    };
  }

  const wl = db.wishlists[req.actorKey!];
  const idx = wl.productIds.indexOf(productId);
  let added = false;
  if (idx >= 0) {
    wl.productIds.splice(idx, 1);
  } else {
    wl.productIds.push(productId);
    added = true;
  }
  wl.updatedAt = new Date().toISOString();

  await saveDb(db);
  const products = db.products.filter((p) => wl.productIds.includes(p.id));
  res.json({ added, productIds: wl.productIds, products });
});
