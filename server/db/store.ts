import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { config } from '../config.js';
import type { DatabaseSchema } from './types.js';
import { createSeedDatabase } from './seed.js';

let memoryDb: DatabaseSchema | null = null;
let pgPool: Pool | null = null;
let pgInitialized = false;

export function getDbMode(): 'postgres' | 'local-json' {
  return config.databaseUrl ? 'postgres' : 'local-json';
}

async function ensurePgTable() {
  if (!config.databaseUrl || pgInitialized) return;
  if (!pgPool) {
    const isLocal = config.databaseUrl.includes('localhost') || config.databaseUrl.includes('127.0.0.1');
    pgPool = new Pool({
      connectionString: config.databaseUrl,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  await pgPool.query(`
    CREATE TABLE IF NOT EXISTS scr_app_state (
      id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  pgInitialized = true;
}

export async function initDatabase(): Promise<DatabaseSchema> {
  if (memoryDb) return memoryDb;

  if (config.databaseUrl) {
    try {
      await ensurePgTable();
      const res = await pgPool!.query('SELECT payload FROM scr_app_state WHERE id = $1', ['main']);
      if (res.rows.length > 0 && res.rows[0].payload) {
        memoryDb = res.rows[0].payload as DatabaseSchema;
        return memoryDb;
      }
      memoryDb = createSeedDatabase();
      await pgPool!.query(
        'INSERT INTO scr_app_state (id, payload) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()',
        ['main', JSON.stringify(memoryDb)]
      );
      return memoryDb;
    } catch (err) {
      console.warn('[SCR DB] PostgreSQL connection failed, falling back to persistent local JSON store:', (err as Error).message);
    }
  }

  fs.mkdirSync(config.dataDir, { recursive: true });
  if (fs.existsSync(config.dbFilePath)) {
    try {
      const raw = fs.readFileSync(config.dbFilePath, 'utf8');
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        memoryDb = parsed;
        return memoryDb;
      }
    } catch (err) {
      console.warn('[SCR DB] Failed to read existing db.json, re-seeding:', (err as Error).message);
    }
  }

  memoryDb = createSeedDatabase();
  persistLocalJson(memoryDb);
  return memoryDb;
}

function persistLocalJson(data: DatabaseSchema) {
  fs.mkdirSync(config.dataDir, { recursive: true });
  const tmpPath = `${config.dbFilePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, config.dbFilePath);
}

export async function getDb(): Promise<DatabaseSchema> {
  if (!memoryDb) {
    return initDatabase();
  }
  return memoryDb;
}

export async function saveDb(data: DatabaseSchema): Promise<void> {
  memoryDb = data;
  if (config.databaseUrl && pgPool && pgInitialized) {
    try {
      await pgPool.query(
        'INSERT INTO scr_app_state (id, payload) VALUES ($1, $2) ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()',
        ['main', JSON.stringify(data)]
      );
    } catch (err) {
      console.error('[SCR DB] Postgres write error:', (err as Error).message);
    }
  }
  persistLocalJson(data);
}
