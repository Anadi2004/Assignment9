import { useState, useEffect } from 'react';
import { BlogProvider, useBlog } from './context/BlogContext';
import BlogList from './components/BlogList';
import BlogDetail from './components/BlogDetail';
import BlogForm from './components/BlogForm';
import Toast from './components/Toast';
import './App.css';

function MainApp() {
  const { state, dispatch } = useBlog();
  const { view } = state;
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleNewPost = () => {
    dispatch({ type: 'SET_EDITING', payload: null });
    dispatch({ type: 'SET_VIEW', payload: 'form' });
  };

  const handleLogoClick = () => {
    dispatch({ type: 'SET_VIEW', payload: 'list' });
  };

  return (
    <div className={`app-root ${darkMode ? 'dark' : ''}`}>
      {/* ── Global Header ── */}
      <header className="app-header">
        <div className="header-container">
          <div className="header-brand" onClick={handleLogoClick} role="button" tabIndex={0}>
            <span className="brand-icon">🖋️</span>
            <div>
              <h1 className="brand-title">
                Blog<span>Sphere</span>
              </h1>
              <p className="brand-tagline">Thoughts, stories & ideas</p>
            </div>
          </div>

          <div className="header-actions">
            {view !== 'form' && (
              <button className="btn btn-primary btn-new-post" onClick={handleNewPost}>
                <span className="btn-icon">✦</span> New Post
              </button>
            )}

            <button
              className="dark-toggle-btn"
              onClick={() => setDarkMode((prev) => !prev)}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </header>

      {/* ── Main Application Content ── */}
      <main className="app-main">
        <div className="main-container">
          {view === 'list' && <BlogList />}
          {view === 'detail' && <BlogDetail />}
          {view === 'form' && <BlogForm />}
        </div>
      </main>

      {/* ── Global Toast Alerts ── */}
      <Toast />

      {/* ── Footer ── */}
      <footer className="app-footer">
        <div className="footer-container">
          <p>
            <strong>Assignment 9</strong>: Blog Application with CRUD, REST API & Axios
          </p>
          <p className="footer-sub">
            Powered by React.js & JSON Server mock API (file-system persistent <code>db.json</code>)
          </p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BlogProvider>
      <MainApp />
    </BlogProvider>
  );
}
