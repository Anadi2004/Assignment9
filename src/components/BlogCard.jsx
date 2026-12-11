import { useBlog } from '../context/BlogContext';
import './BlogCard.css';

const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=600&q=80';

export default function BlogCard({ blog }) {
  const { fetchBlog, dispatch, removeBlog } = useBlog();

  const wordCount = blog.content.trim().split(/\s+/).length;

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  const excerpt = blog.content.length > 180
    ? blog.content.slice(0, 180).trimEnd() + '…'
    : blog.content;

  const tags = blog.tags
    ? blog.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const handleEdit = (e) => {
    e.stopPropagation();
    dispatch({ type: 'SET_EDITING', payload: blog });
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) {
      await removeBlog(blog.id);
    }
  };

  return (
    <article className="blog-card" onClick={() => fetchBlog(blog.id)} role="button" tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && fetchBlog(blog.id)}>

      {/* Thumbnail */}
      <div className="card-thumb">
        <img
          src={blog.imageUrl || PLACEHOLDER_IMG}
          alt={blog.title}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = PLACEHOLDER_IMG; }}
        />
        {blog.videoUrl && <span className="video-badge">▶ Video</span>}
      </div>

      {/* Body */}
      <div className="card-body">
        {/* Tags */}
        {tags.length > 0 && (
          <div className="card-tags">
            {tags.slice(0, 3).map((t) => (
              <span key={t} className="tag">{t}</span>
            ))}
          </div>
        )}

        <h2 className="card-title">{blog.title}</h2>
        <p className="card-excerpt">{excerpt}</p>

        {/* Meta */}
        <div className="card-meta">
          <div className="meta-left">
            <div className="author-avatar">{blog.author?.charAt(0) || 'A'}</div>
            <span className="author-name">{blog.author || 'Anonymous'}</span>
            <span className="meta-sep">·</span>
            <span className="meta-date">{formatDate(blog.createdAt)}</span>
            <span className="meta-sep">·</span>
            <span className="meta-words">{wordCount} words</span>
          </div>
          <div className="card-actions">
            <button className="action-btn edit-btn" onClick={handleEdit} title="Edit blog">
              ✎
            </button>
            <button className="action-btn del-btn" onClick={handleDelete} title="Delete blog">
              ✕
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

