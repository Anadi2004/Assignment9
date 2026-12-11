import { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import {
  getBlogs, getBlogById, createBlog, updateBlog, deleteBlog,
} from '../api/blogs';

const BlogContext = createContext();

const initialState = {
  blogs: [],
  currentBlog: null,
  loading: false,
  error: null,
  toast: null,         // { message, type: 'success'|'error' }
  view: 'list',        // 'list' | 'detail' | 'form'
  editingBlog: null,   // blog object when editing, null for new
  searchQuery: '',
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':  return { ...state, loading: action.payload, error: null };
    case 'SET_ERROR':    return { ...state, loading: false, error: action.payload };
    case 'SET_BLOGS':    return { ...state, loading: false, blogs: action.payload, error: null };
    case 'SET_CURRENT':  return { ...state, loading: false, currentBlog: action.payload };
    case 'SET_VIEW':     return { ...state, view: action.payload, error: null };
    case 'SET_EDITING':  return { ...state, editingBlog: action.payload, view: 'form' };
    case 'SET_SEARCH':   return { ...state, searchQuery: action.payload };
    case 'ADD_BLOG':
      return {
        ...state,
        blogs: [action.payload, ...state.blogs],
        loading: false,
      };
    case 'UPDATE_BLOG':
      return {
        ...state,
        loading: false,
        blogs: state.blogs.map((b) => (String(b.id) === String(action.payload.id) ? action.payload : b)),
        currentBlog:
          state.currentBlog && String(state.currentBlog.id) === String(action.payload.id)
            ? action.payload
            : state.currentBlog,
      };
    case 'DELETE_BLOG':
      return {
        ...state,
        loading: false,
        blogs: state.blogs.filter((b) => String(b.id) !== String(action.payload)),
        currentBlog:
          state.currentBlog && String(state.currentBlog.id) === String(action.payload)
            ? null
            : state.currentBlog,
        view: 'list',
      };
    case 'SET_TOAST':    return { ...state, toast: action.payload };
    case 'CLEAR_TOAST':  return { ...state, toast: null };
    default: return state;
  }
}

export function BlogProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const showToast = useCallback((message, type = 'success') => {
    dispatch({ type: 'SET_TOAST', payload: { message, type } });
    setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 3500);
  }, []);

  const fetchBlogs = useCallback(async (query = '') => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await getBlogs();
      let allBlogs = Array.isArray(res.data) ? res.data : [];

      if (query && query.trim()) {
        const q = query.trim().toLowerCase();
        allBlogs = allBlogs.filter((b) =>
          b.title?.toLowerCase().includes(q) ||
          b.content?.toLowerCase().includes(q) ||
          b.tags?.toLowerCase().includes(q) ||
          b.author?.toLowerCase().includes(q)
        );
      }

      dispatch({ type: 'SET_BLOGS', payload: allBlogs });
    } catch {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Unable to reach the JSON Server at http://localhost:3001. Please verify that the mock server is running.',
      });
    }
  }, []);

  const fetchBlog = useCallback(async (id) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await getBlogById(id);
      dispatch({ type: 'SET_CURRENT', payload: res.data });
      dispatch({ type: 'SET_VIEW', payload: 'detail' });
    } catch {
      dispatch({ type: 'SET_ERROR', payload: `Could not load blog #${id}.` });
    }
  }, []);

  const saveBlog = useCallback(async (formData, id = null) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const now = new Date().toISOString();
      if (id) {
        const res = await updateBlog(id, { ...formData, updatedAt: now });
        dispatch({ type: 'UPDATE_BLOG', payload: res.data });
        showToast('Blog updated successfully!');
        dispatch({ type: 'SET_CURRENT', payload: res.data });
        dispatch({ type: 'SET_VIEW', payload: 'detail' });
      } else {
        const res = await createBlog({ ...formData, createdAt: now, updatedAt: now });
        dispatch({ type: 'ADD_BLOG', payload: res.data });
        showToast('Blog published successfully!');
        dispatch({ type: 'SET_VIEW', payload: 'list' });
      }
    } catch {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Failed to save blog post to JSON Server. Please try again.',
      });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [showToast]);

  const removeBlog = useCallback(async (id) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      await deleteBlog(id);
      dispatch({ type: 'DELETE_BLOG', payload: id });
      showToast('Blog post deleted successfully.');
    } catch {
      dispatch({
        type: 'SET_ERROR',
        payload: 'Failed to delete blog post from JSON Server.',
      });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [showToast]);

  // Initial fetch on mount
  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  return (
    <BlogContext.Provider
      value={{ state, dispatch, fetchBlogs, fetchBlog, saveBlog, removeBlog, showToast }}
    >
      {children}
    </BlogContext.Provider>
  );
}

export const useBlog = () => useContext(BlogContext);
