import fs from 'node:fs';
import path from 'node:path';

const SEED_PATH = path.resolve(process.cwd(), 'db.json');
const TMP_PATH = '/tmp/assignment9-blogs-db.json';

function readSeed() {
  try {
    if (fs.existsSync(SEED_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf-8') || '{}');
      return { blogs: Array.isArray(parsed.blogs) ? parsed.blogs : [] };
    }
  } catch {
    // ignore
  }
  return { blogs: [] };
}

export function readDb() {
  if (process.env.VERCEL) {
    if (fs.existsSync(TMP_PATH)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(TMP_PATH, 'utf-8') || '{}');
        if (Array.isArray(parsed.blogs)) return { blogs: parsed.blogs };
      } catch {
        // fall through to seed
      }
    }
    const seed = readSeed();
    try {
      fs.writeFileSync(TMP_PATH, JSON.stringify(seed, null, 2), 'utf-8');
    } catch {
      // ignore
    }
    return seed;
  }

  return readSeed();
}

export function writeDb(data) {
  const target = process.env.VERCEL ? TMP_PATH : SEED_PATH;
  fs.writeFileSync(target, JSON.stringify(data, null, 2), 'utf-8');
}
