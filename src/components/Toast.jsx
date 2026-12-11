import { useEffect } from 'react';
import { useBlog } from '../context/BlogContext';
import './Toast.css';

export default function Toast() {
  const { state, dispatch } = useBlog();
  const { toast } = state;

  useEffect(() => {
    if (!toast) return;
  }, [toast]);

  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type}`} role="alert">
      <span className="toast-icon">
        {toast.type === 'success' ? '✓' : '✕'}
      </span>
      <span className="toast-msg">{toast.message}</span>
      <button
        className="toast-close"
        onClick={() => dispatch({ type: 'CLEAR_TOAST' })}
        aria-label="Close"
      >
        ✕
      </button>
    </div>
  );
}

