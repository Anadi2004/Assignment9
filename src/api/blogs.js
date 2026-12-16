import axios from 'axios';
import seedDb from '../../db.json';

const BASE_URL = '/api';
const LOCAL_STORAGE_KEY = 'blogsphere_fallback_db';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

function readFallbackBlogs() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  const initial = Array.isArray(seedDb?.blogs) ? seedDb.blogs : [];
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // ignore
  }
  return initial;
}

function writeFallbackBlogs(blogs) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(blogs));
  } catch {
    // ignore
  }
}

export const getBlogs = async () => {
  try {
    const res = await api.get('/blogs');
    if (Array.isArray(res.data)) {
      writeFallbackBlogs(res.data);
      return res;
    }
  } catch {
    // Fall back to local seed + localStorage if API is unavailable
  }
  return { data: readFallbackBlogs() };
};

export const getBlogById = async (id) => {
  try {
    const res = await api.get(`/blogs/${id}`);
    if (res.data && typeof res.data === 'object' && res.data.id) {
      return res;
    }
  } catch {
    // fallback below
  }
  const found = readFallbackBlogs().find((b) => String(b.id) === String(id));
  if (!found) {
    throw new Error('Blog not found');
  }
  return { data: found };
};

export const searchBlogs = async (query) => {
  const q = String(query || '').trim().toLowerCase();
  try {
    const res = await api.get(`/blogs?q=${encodeURIComponent(query)}`);
    if (Array.isArray(res.data)) {
      return res;
    }
  } catch {
    // fallback below
  }
  const blogs = readFallbackBlogs().filter(
    (b) =>
      b.title?.toLowerCase().includes(q) ||
      b.content?.toLowerCase().includes(q) ||
      b.tags?.toLowerCase().includes(q) ||
      b.author?.toLowerCase().includes(q)
  );
  return { data: blogs };
};

export const createBlog = async (data) => {
  try {
    const res = await api.post('/blogs', data);
    if (res.data && typeof res.data === 'object' && res.data.id) {
      const blogs = readFallbackBlogs();
      writeFallbackBlogs([...blogs, res.data]);
      return res;
    }
  } catch {
    // fallback below
  }
  const blogs = readFallbackBlogs();
  const newBlog = { ...data, id: data.id ? String(data.id) : Date.now().toString(36) };
  writeFallbackBlogs([...blogs, newBlog]);
  return { data: newBlog };
};

export const updateBlog = async (id, data) => {
  try {
    const res = await api.put(`/blogs/${id}`, data);
    if (res.data && typeof res.data === 'object' && res.data.id) {
      const blogs = readFallbackBlogs().map((b) => (String(b.id) === String(id) ? res.data : b));
      writeFallbackBlogs(blogs);
      return res;
    }
  } catch {
    // fallback below
  }
  const blogs = readFallbackBlogs();
  const idx = blogs.findIndex((b) => String(b.id) === String(id));
  if (idx === -1) throw new Error('Blog not found');
  const updated = { ...blogs[idx], ...data, id: String(id) };
  blogs[idx] = updated;
  writeFallbackBlogs(blogs);
  return { data: updated };
};

export const deleteBlog = async (id) => {
  try {
    const res = await api.delete(`/blogs/${id}`);
    if (res.status >= 200 && res.status < 300) {
      const blogs = readFallbackBlogs().filter((b) => String(b.id) !== String(id));
      writeFallbackBlogs(blogs);
      return res;
    }
  } catch {
    // fallback below
  }
  const blogs = readFallbackBlogs().filter((b) => String(b.id) !== String(id));
  writeFallbackBlogs(blogs);
  return { data: { id } };
};
