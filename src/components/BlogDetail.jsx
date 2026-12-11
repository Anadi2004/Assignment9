import { useBlog } from '../context/BlogContext';
import './BlogDetail.css';

export default function BlogDetail() {
  const { state, dispatch, removeBlog } = useBlog();
  const { currentBlog: blog } = state;

  if (!blog) return null;

  const wordCount = blog.content ? blog.content.trim().split(/\s+/).filter(Boolean).length : 0;
  const readTime = Math.max(1, Math.ceil(wordCount / 200));

  const tags = blog.tags
    ? blog.tags.split(',').map((t) => t.trim()).filter(Boolean)
    : [];

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  const handleEdit = () => {
    dispatch({ type: 'SET_EDITING', payload: blog });
  };

  const handleDelete = async () => {
    if (window.confirm(`Delete "${blog.title}"? This cannot be undone.`)) {
      await removeBlog(blog.id);
    }
  };

  const handleBack = () => {
    dispatch({ type: 'SET_VIEW', payload: 'list' });
  };

  // Helper to extract YouTube embed URL if applicable
  const getYouTubeEmbedUrl = (url) => {
    if (!url) return null;
    const regExp = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/;
    const match = url.match(regExp);
    return match && match[1] ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
  };

  const youtubeEmbedUrl = getYouTubeEmbedUrl(blog.videoUrl);

  return (
    <div className="detail-wrap">
      {/* ── Back Navigation ── */}
      <div className="detail-top-nav">
        <button className="back-btn" onClick={handleBack}>
          ← Back to all posts
        </button>

        <div className="detail-top-actions">
          <button className="btn btn-outline btn-sm" onClick={handleEdit}>
            ✎ Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            ✕ Delete
          </button>
        </div>
      </div>

      <article className="detail-article">
        {/* Cover Image */}
        {blog.imageUrl && (
          <div className="detail-cover">
            <img
              src={blog.imageUrl}
              alt={blog.title}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="detail-content">
          {/* Tags */}
          {tags.length > 0 && (
            <div className="detail-tags">
              {tags.map((t) => (
                <span key={t} className="tag">
                  {t}
                </span>
              ))}
            </div>
          )}

          {/* Title */}
          <h1 className="detail-title">{blog.title}</h1>

          {/* Meta Information */}
          <div className="detail-meta">
            <div className="detail-author">
              <div className="author-avatar-lg">{blog.author?.charAt(0) || 'A'}</div>
              <div>
                <span className="detail-author-name">{blog.author || 'Anonymous'}</span>
                <div className="detail-dates">
                  Published {formatDate(blog.createdAt)}
                  {blog.updatedAt && blog.updatedAt !== blog.createdAt && (
                    <span> · Updated {formatDate(blog.updatedAt)}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="detail-stats">
              <span className="stat-pill">📖 {readTime} min read</span>
              <span className="stat-pill">📝 {wordCount} words (max 1000)</span>
            </div>
          </div>

          <hr className="detail-divider" />

          {/* Body Content */}
          <div className="detail-body">
            {blog.content
              ? blog.content
                  .split('\n')
                  .filter((p) => p.trim().length > 0)
                  .map((para, i) => <p key={i}>{para}</p>)
              : null}
          </div>

          {/* Embedded Video */}
          {blog.videoUrl && (
            <div className="detail-video">
              <h3 className="video-label">📹 Embedded Media Video</h3>
              {youtubeEmbedUrl ? (
                <div className="video-responsive-wrapper">
                  <iframe
                    src={youtubeEmbedUrl}
                    title={blog.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video
                  controls
                  className="detail-video-player"
                  src={blog.videoUrl}
                  aria-label="Blog video"
                >
                  Your browser does not support the video tag.
                </video>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="detail-footer">
            <button className="btn btn-outline" onClick={handleEdit}>
              ✎ Edit Post
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              Delete Post
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
