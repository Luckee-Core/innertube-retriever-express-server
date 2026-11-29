import fs from 'node:fs';
import path from 'node:path';

/**
 * Reads PORT from cwd .env so repo .env wins over Luckee Hub `export PORT=…`.
 */
export const readPortFromEnvFile = (): number | null => {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return null;
  }
  const content = fs.readFileSync(envPath, 'utf8');
  const match = content.match(/^PORT=(.*)$/m);
  if (!match) {
    return null;
  }
  const raw = match[1].trim().replace(/^["']|["']$/g, '');
  const port = Number(raw);
  if (!Number.isFinite(port) || port <= 0 || port >= 65536) {
    return null;
  }
  return port;
};
