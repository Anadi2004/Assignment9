import { useBlog } from '../context/BlogContext';
import './SearchBar.css';

export default function SearchBar() {
  const { state, dispatch, fetchBlogs } = useBlog();
  const { searchQuery } = state;

  const handleChange = (e) => {
    const q = e.target.value;
    dispatch({ type: 'SET_SEARCH', payload: q });
    fetchBlogs(q);
  };

  const handleClear = () => {
    dispatch({ type: 'SET_SEARCH', payload: '' });
    fetchBlogs('');
  };

  return (
    <div className="search-container">
      <div className="search-box">
        <span className="search-ico">⌕</span>
        <input
          type="search"
          className="search-input"
          placeholder="Search blogs by title, content or tags..."
          value={searchQuery}
          onChange={handleChange}
          aria-label="Search blogs"
        />
        {searchQuery && (
          <button className="search-clear" onClick={handleClear} aria-label="Clear search">
            ✕
          </button>
        )}
      </div>
      {searchQuery && (
        <p className="search-hint">
          Showing results for <strong>"{searchQuery}"</strong>
        </p>
      )}
    </div>
  );
}

