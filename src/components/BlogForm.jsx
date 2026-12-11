import { useState, useEffect } from 'react';
import { useBlog } from '../context/BlogContext';
import './BlogForm.css';

const MAX_WORDS = 1000;

const SAMPLE_IMAGES = [
  { label: 'Technology', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80' },
  { label: 'Coding', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80' },
  { label: 'Design', url: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&q=80' },
  { label: 'Writing', url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80' },
];

export default function BlogForm() {
  const { state, dispatch, saveBlog } = useBlog();
  const { editingBlog, loading } = state;

  const [formData, setFormData] = useState({
    title: '',
    author: '',
    tags: '',
    imageUrl: '',
    videoUrl: '',
    content: '',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editingBlog) {
      setFormData({
        title: editingBlog.title || '',
        author: editingBlog.author || '',
        tags: editingBlog.tags || '',
        imageUrl: editingBlog.imageUrl || '',
        videoUrl: editingBlog.videoUrl || '',
        content: editingBlog.content || '',
      });
    } else {
      setFormData({
        title: '',
        author: '',
        tags: '',
        imageUrl: '',
        videoUrl: '',
        content: '',
      });
    }
    setErrors({});
  }, [editingBlog]);

  const countWords = (text) => {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const wordCount = countWords(formData.content);
  const wordsRemaining = MAX_WORDS - wordCount;
  const isOverLimit = wordCount > MAX_WORDS;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.title.trim()) {
      errs.title = 'Title is required';
    }
    if (!formData.author.trim()) {
      errs.author = 'Author name is required';
    }
    if (!formData.content.trim()) {
      errs.content = 'Blog content is required';
    } else if (wordCount > MAX_WORDS) {
      errs.content = `Blog content cannot exceed ${MAX_WORDS} words (currently ${wordCount} words)`;
    }
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    await saveBlog(formData, editingBlog?.id || null);
  };

  const handleCancel = () => {
    dispatch({ type: 'SET_VIEW', payload: editingBlog ? 'detail' : 'list' });
  };

  const wordCountClass =
    isOverLimit ? 'limit-exceeded' : wordCount > 850 ? 'limit-warning' : 'limit-normal';

  return (
    <div className="form-wrapper">
      <div className="form-card-container">
        <div className="form-header">
          <div>
            <h2 className="form-heading">
              {editingBlog ? '✎ Edit Blog Post' : '✦ Create New Blog Post'}
            </h2>
            <p className="form-subheading">
              Share your thoughts, tutorials, and insights with the world.
            </p>
          </div>
          <button type="button" className="close-btn" onClick={handleCancel} title="Cancel">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {/* Title */}
          <div className="form-row">
            <label htmlFor="title">
              Blog Title <span className="req">*</span>
            </label>
            <input
              id="title"
              type="text"
              name="title"
              placeholder="e.g. Master Modern State Management in React"
              value={formData.title}
              onChange={handleChange}
              className={errors.title ? 'input-error' : ''}
              disabled={loading}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          {/* Author & Tags */}
          <div className="form-grid-2">
            <div className="form-row">
              <label htmlFor="author">
                Author <span className="req">*</span>
              </label>
              <input
                id="author"
                type="text"
                name="author"
                placeholder="e.g. Sarah Jenkins"
                value={formData.author}
                onChange={handleChange}
                className={errors.author ? 'input-error' : ''}
                disabled={loading}
              />
              {errors.author && <span className="field-error">{errors.author}</span>}
            </div>

            <div className="form-row">
              <label htmlFor="tags">Tags (comma separated)</label>
              <input
                id="tags"
                type="text"
                name="tags"
                placeholder="e.g. react, javascript, tutorial"
                value={formData.tags}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          {/* Media: Image & Video URLs */}
          <div className="form-grid-2">
            <div className="form-row">
              <label htmlFor="imageUrl">Cover Image URL</label>
              <input
                id="imageUrl"
                type="url"
                name="imageUrl"
                placeholder="https://example.com/image.jpg"
                value={formData.imageUrl}
                onChange={handleChange}
                disabled={loading}
              />
              <div className="sample-presets">
                <span className="preset-label">Presets:</span>
                {SAMPLE_IMAGES.map((img) => (
                  <button
                    key={img.label}
                    type="button"
                    className="preset-btn"
                    onClick={() => setFormData((prev) => ({ ...prev, imageUrl: img.url }))}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-row">
              <label htmlFor="videoUrl">Video URL (Direct MP4 or YouTube embed)</label>
              <input
                id="videoUrl"
                type="text"
                name="videoUrl"
                placeholder="https://example.com/video.mp4 or YouTube link"
                value={formData.videoUrl}
                onChange={handleChange}
                disabled={loading}
              />
              <span className="field-hint">Supports direct video files or YouTube video links</span>
            </div>
          </div>

          {/* Media Previews */}
          {(formData.imageUrl || formData.videoUrl) && (
            <div className="media-preview-box">
              {formData.imageUrl && (
                <div className="img-preview">
                  <span className="preview-label">Image Preview:</span>
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* Content with 1000 words limit */}
          <div className="form-row">
            <div className="label-with-counter">
              <label htmlFor="content">
                Blog Content <span className="req">*</span>
              </label>
              <div className={`word-counter-pill ${wordCountClass}`}>
                <strong>{wordCount}</strong> / {MAX_WORDS} words
                {isOverLimit ? (
                  <span className="counter-msg"> ({Math.abs(wordsRemaining)} over limit!)</span>
                ) : (
                  <span className="counter-msg"> ({wordsRemaining} left)</span>
                )}
              </div>
            </div>

            <textarea
              id="content"
              name="content"
              rows={12}
              placeholder="Write your article here... You can use paragraphs and multiple lines. Max 1000 words."
              value={formData.content}
              onChange={handleChange}
              className={errors.content || isOverLimit ? 'input-error' : ''}
              disabled={loading}
            />

            {errors.content && <span className="field-error">{errors.content}</span>}
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-outline"
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || isOverLimit}
            >
              {loading ? 'Saving...' : editingBlog ? 'Update Blog' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

