import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info';
  createdAt: string;
}

interface NotificationContextValue {
  notify: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
  history: AppNotification[];
  clearHistory: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<AppNotification[]>([]);
  const [history, setHistory] = useState<AppNotification[]>([
    {
      id: 'init-1',
      title: 'Welcome to SCR',
      message: 'Play SCR Gaming Zone to unlock demo promotional coupons!',
      type: 'info',
      createdAt: new Date().toISOString(),
    },
  ]);

  const notify = useCallback((title: string, message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const item: AppNotification = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      message,
      type,
      createdAt: new Date().toISOString(),
    };
    setToasts((prev) => [item, ...prev].slice(0, 4));
    setHistory((prev) => [item, ...prev].slice(0, 20));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== item.id));
    }, 4200);
  }, []);

  const clearHistory = useCallback(() => setHistory([]), []);

  return (
    <NotificationContext.Provider value={{ notify, history, clearHistory }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.95 }}
              className="pointer-events-auto glass-panel rounded-xl p-3.5 flex items-start gap-3 border-l-4"
              style={{
                borderLeftColor:
                  t.type === 'success' ? '#00D4FF' : t.type === 'error' ? '#EF4444' : '#D4AF37',
              }}
            >
              <div className="mt-0.5 shrink-0">
                {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-electric-400" />}
                {t.type === 'error' && <AlertTriangle className="w-5 h-5 text-red-400" />}
                {t.type === 'info' && <Info className="w-5 h-5 text-gold-400" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-silver-100">{t.title}</p>
                <p className="text-xs text-silver-400 mt-0.5 leading-relaxed">{t.message}</p>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="text-silver-500 hover:text-silver-200 p-0.5"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </NotificationContext.Provider>
  );
};

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used inside NotificationProvider');
  return ctx;
}
