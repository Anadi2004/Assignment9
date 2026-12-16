import { readDb, writeDb } from './_db.js';

export default async function handler(req, res) {
  try {
    const db = readDb();

    if (req.method === 'GET') {
      const q = String(req.query?.q || '').trim().toLowerCase();
      const blogs = q
        ? db.blogs.filter(
            (b) =>
              b.title?.toLowerCase().includes(q) ||
              b.content?.toLowerCase().includes(q) ||
              b.tags?.toLowerCase().includes(q) ||
              b.author?.toLowerCase().includes(q)
          )
        : db.blogs;
      return res.status(200).json(blogs);
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const newBlog = {
        ...body,
        id: body.id ? String(body.id) : Date.now().toString(36),
      };
      db.blogs.push(newBlog);
      writeDb(db);
      return res.status(201).json(newBlog);
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Internal Server Error' });
  }
}
