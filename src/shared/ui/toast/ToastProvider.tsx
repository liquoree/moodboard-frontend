import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, X } from 'lucide-react';
import { ToastContext } from './ToastContext';
import s from './ToastProvider.module.scss';

interface Notice {
  id: number;
  message: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<Notice | null>(null);
  const nextId = useRef(0);
  const success = useCallback((message: string) => {
    setNotice({ id: ++nextId.current, message });
  }, []);
  const value = useMemo(() => ({ success }), [success]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => {
      setNotice((current) => (current?.id === notice.id ? null : current));
    }, 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {notice &&
        createPortal(
          <div className={s.toast} role="status" aria-live="polite">
            <CheckCircle2 className={s.icon} size={21} aria-hidden="true" />
            <span>{notice.message}</span>
            <button type="button" className={s.close} aria-label="Закрыть уведомление" onClick={() => setNotice(null)}>
              <X size={17} aria-hidden="true" />
            </button>
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}
