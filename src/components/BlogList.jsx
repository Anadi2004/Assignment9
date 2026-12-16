import { useBlog } from '../context/BlogContext';
import SearchBar from './SearchBar';
import BlogCard from './BlogCard';
import Loader from './Loader';
import './BlogList.css';

export default function BlogList() {
  const { state, dispatch, fetchBlogs } = useBlog();
  const { blogs, loading, error, searchQuery } = state;

  return (
    <div className="blog-list-container">
      {/* Search Bar */}
      <SearchBar />

      {/* Loading Indicator */}
      {loading && <Loader message="Fetching blog posts..." />}

      {/* Error Message when API request fails */}
      {!loading && error && (
        <div className="error-card" role="alert">
          <div className="error-icon">⚠️</div>
          <div className="error-content">
            <h3 className="error-title">Failed to Load Blogs</h3>
            <p className="error-message">{error}</p>
            <p className="error-hint">
              Ensure the Vite dev server is running so the <code>db.json</code> file-system API is active.
            </p>
            <button className="btn btn-outline btn-retry" onClick={() => fetchBlogs(searchQuery)}>
              ↻ Retry Request
            </button>
          </div>
        </div>
      )}

      {/* Empty State when no blogs are available */}
      {!loading && !error && blogs.length === 0 && (
        <div className="empty-blogs-card">
          <div className="empty-blogs-icon">{searchQuery ? '🔍' : '✍️'}</div>
          <h3 className="empty-blogs-title">
            {searchQuery ? 'No Matching Blogs Found' : 'No Blogs Available Yet'}
          </h3>
          <p className="empty-blogs-subtitle">
            {searchQuery
              ? `We couldn't find any blog posts containing "${searchQuery}". Try different keywords or clear your search.`
              : 'The blog collection is currently empty. Start by sharing your first story with the community!'}
          </p>

          {searchQuery ? (
            <button
              className="btn btn-outline"
              onClick={() => {
                dispatch({ type: 'SET_SEARCH', payload: '' });
                fetchBlogs('');
              }}
            >
              Clear Search
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => dispatch({ type: 'SET_VIEW', payload: 'form' })}
            >
              ✦ Write the First Blog
            </button>
          )}
        </div>
      )}

      {/* Blog Cards Grid */}
      {!loading && !error && blogs.length > 0 && (
        <div className="blogs-content-section">
          <div className="blogs-status-bar">
            <span className="blogs-count">
              Showing <strong>{blogs.length}</strong> {blogs.length === 1 ? 'article' : 'articles'}
              {searchQuery && ` for "${searchQuery}"`}
            </span>
          </div>

          <div className="blogs-grid">
            {blogs.map((blog) => (
              <BlogCard key={blog.id} blog={blog} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

