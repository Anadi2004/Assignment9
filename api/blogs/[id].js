import { readDb, writeDb } from '../_db.js';

export default async function handler(req, res) {
  try {
    const id = String(req.query?.id || '');
    const db = readDb();
    const idx = db.blogs.findIndex((b) => String(b.id) === id);

    if (req.method === 'GET') {
      if (idx === -1) return res.status(404).json({ error: 'Blog not found' });
      return res.status(200).json(db.blogs[idx]);
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      if (idx === -1) return res.status(404).json({ error: 'Blog not found' });
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const updated = { ...db.blogs[idx], ...body, id };
      db.blogs[idx] = updated;
      writeDb(db);
      return res.status(200).json(updated);
    }

    if (req.method === 'DELETE') {
      if (idx === -1) return res.status(404).json({ error: 'Blog not found' });
      const [removed] = db.blogs.splice(idx, 1);
      writeDb(db);
      return res.status(200).json(removed);
    }

    res.setHeader('Allow', ['GET', 'PUT', 'PATCH', 'DELETE']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
}
