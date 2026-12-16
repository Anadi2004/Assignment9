import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(__dirname, 'db.json');

function readDb() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { blogs: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  const parsed = JSON.parse(raw || '{}');
  return { blogs: Array.isArray(parsed.blogs) ? parsed.blogs : [] };
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function attachBlogsMiddleware(middlewares) {
  middlewares.use('/api/blogs', async (req, res, next) => {
    try {
      const url = new URL(req.url || '/', 'http://localhost');
      const id = url.pathname.replace(/^\/+/, '');
      const db = readDb();

      if (req.method === 'GET' && !id) {
        const q = (url.searchParams.get('q') || '').trim().toLowerCase();
        const blogs = q
          ? db.blogs.filter(
              (b) =>
                b.title?.toLowerCase().includes(q) ||
                b.content?.toLowerCase().includes(q) ||
                b.tags?.toLowerCase().includes(q) ||
                b.author?.toLowerCase().includes(q)
            )
          : db.blogs;
        return sendJson(res, 200, blogs);
      }

      if (req.method === 'GET' && id) {
        const found = db.blogs.find((b) => String(b.id) === String(id));
        if (!found) return sendJson(res, 404, { error: 'Blog not found' });
        return sendJson(res, 200, found);
      }

      if (req.method === 'POST' && !id) {
        const body = await readJsonBody(req);
        const newBlog = {
          ...body,
          id: body.id ? String(body.id) : Date.now().toString(36),
        };
        db.blogs.push(newBlog);
        writeDb(db);
        return sendJson(res, 201, newBlog);
      }

      if ((req.method === 'PUT' || req.method === 'PATCH') && id) {
        const body = await readJsonBody(req);
        const idx = db.blogs.findIndex((b) => String(b.id) === String(id));
        if (idx === -1) return sendJson(res, 404, { error: 'Blog not found' });
        const updated = { ...db.blogs[idx], ...body, id: String(id) };
        db.blogs[idx] = updated;
        writeDb(db);
        return sendJson(res, 200, updated);
      }

      if (req.method === 'DELETE' && id) {
        const idx = db.blogs.findIndex((b) => String(b.id) === String(id));
        if (idx === -1) return sendJson(res, 404, { error: 'Blog not found' });
        const [removed] = db.blogs.splice(idx, 1);
        writeDb(db);
        return sendJson(res, 200, removed);
      }

      return next();
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'File system DB error' });
    }
  });
}

function fileSystemBlogsApi() {
  return {
    name: 'file-system-blogs-api',
    configureServer(server) {
      attachBlogsMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachBlogsMiddleware(server.middlewares);
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), fileSystemBlogsApi()],
});
