import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const config = {
  port: Number(process.env.PORT) || 4000,
  jwtSecret: process.env.JWT_SECRET || 'scr-demo-platform-jwt-secret-key-2026',
  databaseUrl: process.env.DATABASE_URL || '',
  dataDir: path.join(__dirname, 'data'),
  dbFilePath: path.join(__dirname, 'data', 'db.json'),
  clientDistPath: path.resolve(__dirname, '..', 'dist'),
};
