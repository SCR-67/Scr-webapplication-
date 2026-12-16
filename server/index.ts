import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import cors from 'cors';
import express from 'express';
import { config } from './config.js';
import { getDb, getDbMode, initDatabase, saveDb } from './db/store.js';
import { attachActor } from './middleware/auth.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { cartRouter } from './routes/cart.js';
import { gamesRouter } from './routes/games.js';
import { ordersRouter } from './routes/orders.js';
import { productsRouter } from './routes/products.js';
import { wishlistRouter } from './routes/wishlist.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(attachActor);

app.get('/api/health', async (_req, res) => {
  const db = await getDb();
  res.json({
    status: 'ok',
    brand: 'SCR',
    dbMode: getDbMode(),
    productsCount: db.products.length,
    categoriesCount: db.categories.length,
  });
});

app.use('/api/auth', authRouter);
app.use('/api', productsRouter);
app.use('/api/cart', cartRouter);
app.use('/api/wishlist', wishlistRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/games', gamesRouter);
app.use('/api/admin', adminRouter);

app.post('/api/support', async (req, res) => {
  const { name, email, subject, message } = req.body as {
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };
  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  const db = await getDb();
  const ticket = {
    id: `TKT-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    name: name.trim(),
    email: email.trim(),
    subject: subject?.trim() || 'General Inquiry',
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  db.supportTickets.unshift(ticket);
  await saveDb(db);
  res.status(201).json({ ticket, message: 'Support inquiry logged successfully.' });
});

// Serve built frontend in production if dist/ exists
if (fs.existsSync(config.clientDistPath)) {
  app.use(express.static(config.clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(config.clientDistPath, 'index.html'));
  });
}

initDatabase()
  .then((db) => {
    app.listen(config.port, () => {
      console.log(`[SCR API] Running on http://localhost:${config.port} (${getDbMode()}, ${db.products.length} products seeded)`);
    });
  })
  .catch((err) => {
    console.error('[SCR API] Failed to initialize database:', err);
    process.exit(1);
  });
