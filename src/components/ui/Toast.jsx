import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import './Toast.css';

const ToastContext = createContext(null);

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id));
      }, 200);
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.map(t => t.id === id ? { ...t, exiting: true } : t));
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 200);
  }, []);

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  };

  return (
    <ToastContext.Provider value={addToast}>
      {children}
      <div className="toast-container">
        {toasts.map(toast => {
          const IconComp = icons[toast.type] || Info;
          return (
            <div key={toast.id} className={`toast toast-${toast.type} ${toast.exiting ? 'exiting' : ''}`}>
              <span className="toast-icon"><IconComp size={18} /></span>
              <span className="toast-message">{toast.message}</span>
              <button className="toast-close" onClick={() => removeToast(toast.id)}>
                <X size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export default function Toast({ title, message, type = 'info', onClose }) {
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    info: Info,
  };
  const IconComp = icons[type] || Info;

  return (
    <div className="toast-container">
      <div className={`toast toast-${type}`}>
        <span className="toast-icon"><IconComp size={18} /></span>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {title && <span className="toast-title" style={{ fontWeight: 600, fontSize: '13px' }}>{title}</span>}
          <span className="toast-message">{message}</span>
        </div>
        {onClose && (
          <button className="toast-close" onClick={onClose} style={{ marginLeft: 'auto' }}>
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
