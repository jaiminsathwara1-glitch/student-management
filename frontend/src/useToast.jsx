import { useState, useEffect, useRef } from 'react';

const TOAST_DURATION = 3500;

export const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef({});

  const addToast = (message, type = 'info', sub = '') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, sub }]);
    timersRef.current[id] = setTimeout(() => removeToast(id), TOAST_DURATION);
    return id;
  };

  const removeToast = (id) => {
    clearTimeout(timersRef.current[id]);
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  return { toasts, addToast, removeToast };
};

const ICON_MAP = { success: '✅', error: '❌', info: 'ℹ️' };

export const ToastContainer = ({ toasts, onRemove }) => (
  <div className="toast-container" aria-live="polite">
    {toasts.map(toast => (
      <div key={toast.id} className={`toast ${toast.type}`} role="alert">
        <span className="toast-icon">{ICON_MAP[toast.type] || 'ℹ️'}</span>
        <div className="toast-content">
          <div className="toast-message">{toast.message}</div>
          {toast.sub && <div className="toast-sub">{toast.sub}</div>}
        </div>
        <button
          onClick={() => onRemove(toast.id)}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '16px', padding: '2px' }}
          aria-label="Dismiss"
        >✕</button>
      </div>
    ))}
  </div>
);
