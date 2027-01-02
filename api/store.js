import { createRequire } from 'node:module';
import { get, put } from '@vercel/blob';

const require = createRequire(import.meta.url);
const seedStore = require('../src/data/seedStore.json');

const BLOB_PATH = 'store/studio-data.json';

async function readCurrentStore() {
  try {
    const result = await get(BLOB_PATH, {
      access: 'private',
      useCache: false,
    });
    if (result && result.statusCode === 200 && result.stream) {
      const parsed = await new Response(result.stream).json();
      return {
        sites: Array.isArray(parsed.sites) ? parsed.sites : seedStore.sites,
        enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
        presets: Array.isArray(parsed.presets) ? parsed.presets : null,
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : seedStore.updatedAt || 1,
      };
    }
  } catch (err) {
    console.error('Vercel Blob read error (falling back to seed):', err);
  }
  return {
    sites: seedStore.sites,
    enquiries: seedStore.enquiries || [],
    presets: seedStore.presets || null,
    updatedAt: seedStore.updatedAt || 1,
  };
}

export async function GET() {
  try {
    const data = await readCurrentStore();
    return Response.json(data, {
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    console.error('GET /api/store failed:', err);
    return Response.json({ ok: false, error: 'Failed to load studio store' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const incoming = await request.json();
    const current = await readCurrentStore();
    const nextData = {
      sites: incoming.sites !== undefined ? incoming.sites : current.sites,
      enquiries: incoming.enquiries !== undefined ? incoming.enquiries : current.enquiries,
      presets: incoming.presets !== undefined ? incoming.presets : current.presets,
      updatedAt: Date.now(),
    };

    await put(BLOB_PATH, JSON.stringify(nextData), {
      access: 'private',
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: 'application/json',
    });

    return Response.json(
      { ok: true, updatedAt: nextData.updatedAt },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error('POST /api/store failed:', err);
    return Response.json({ ok: false, error: 'Failed to save studio store' }, { status: 500 });
  }
}

export async function PUT(request) {
  return POST(request);
}
