import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STORE_FILE = path.join(DATA_DIR, 'studio-data.json');

function readStoreFile() {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      return { sites: null, enquiries: [], presets: null, updatedAt: 0 };
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      sites: Array.isArray(parsed.sites) ? parsed.sites : null,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      presets: Array.isArray(parsed.presets) ? parsed.presets : null,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0,
    };
  } catch {
    return { sites: null, enquiries: [], presets: null, updatedAt: 0 };
  }
}

function writeStoreFile(nextData) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(nextData, null, 2), 'utf-8');
}

function attachStoreMiddleware(middlewares) {
  middlewares.use('/api/store', (req, res, next) => {
    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify(readStoreFile()));
      return;
    }

    if (req.method === 'POST' || req.method === 'PUT') {
      const chunks = [];
      req.on('data', (chunk) => chunks.push(chunk));
      req.on('end', () => {
        try {
          const bodyStr = Buffer.concat(chunks).toString('utf-8');
          const incoming = JSON.parse(bodyStr || '{}');
          const current = readStoreFile();
          const nextData = {
            sites: incoming.sites !== undefined ? incoming.sites : current.sites,
            enquiries:
              incoming.enquiries !== undefined ? incoming.enquiries : current.enquiries,
            presets: incoming.presets !== undefined ? incoming.presets : current.presets,
            updatedAt: Date.now(),
          };
          writeStoreFile(nextData);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: true, updatedAt: nextData.updatedAt }));
        } catch (err) {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ ok: false, error: String(err) }));
        }
      });
      return;
    }

    next();
  });
}

function studioStorePlugin() {
  return {
    name: 'hk-webcraft-store-api',
    configureServer(server) {
      attachStoreMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachStoreMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), studioStorePlugin()],
  server: {
    watch: {
      ignored: ['**/data/**'],
    },
  },
});
