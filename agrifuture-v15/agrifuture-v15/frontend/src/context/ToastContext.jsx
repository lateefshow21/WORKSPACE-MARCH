import { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback(({ message, type = 'info', duration = 4000 }) => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p.slice(-4), { id, message, type, duration }]);
    if (duration > 0) setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), duration);
    return id;
  }, []);
  const removeToast = useCallback((id) => setToasts(p => p.filter(t => t.id !== id)), []);

  const toast = {
    success: (message, opts) => addToast({ message, type: 'success', ...opts }),
    error: (message, opts) => addToast({ message, type: 'error', duration: 6000, ...opts }),
    info: (message, opts) => addToast({ message, type: 'info', ...opts }),
    warning: (message, opts) => addToast({ message, type: 'warning', ...opts }),
  };

  const styles = {
    success: { bg: 'bg-green-600', icon: <CheckCircle className="w-4 h-4" /> },
    error:   { bg: 'bg-red-500',   icon: <AlertCircle className="w-4 h-4" /> },
    info:    { bg: 'bg-blue-500',  icon: <Info className="w-4 h-4" /> },
    warning: { bg: 'bg-amber-500', icon: <AlertTriangle className="w-4 h-4" /> },
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(t => {
          const s = styles[t.type] || styles.info;
          return (
            <div key={t.id} className={`flex items-center gap-3 ${s.bg} text-white px-4 py-3.5 rounded-2xl shadow-xl max-w-sm pointer-events-auto animate-slide-up`}>
              <span className="shrink-0">{s.icon}</span>
              <p className="text-sm font-medium flex-1 leading-snug">{t.message}</p>
              <button onClick={() => removeToast(t.id)} className="shrink-0 opacity-70 hover:opacity-100 transition"><X className="w-3.5 h-3.5" /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast outside ToastProvider');
  return ctx;
};
