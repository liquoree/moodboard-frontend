import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, ImageOff, LoaderCircle, X } from 'lucide-react';
import s from './ui.module.scss';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'normal' | 'small';
  full?: boolean;
};

export function Button({ variant = 'primary', size = 'normal', full, className = '', ...props }: ButtonProps) {
  return <button className={`${s.button} ${s[variant]} ${size === 'small' ? s.small : ''} ${full ? s.full : ''} ${className}`} {...props} />;
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };
export function Field({ label, hint, id, ...props }: FieldProps) {
  const fieldId = id || `field-${props.name || 'input'}`;
  return (
    <label className={s.field} htmlFor={fieldId}>
      <span className={s.fieldLabel}>{label}</span>
      <input id={fieldId} className={s.fieldControl} {...props} />
      {hint && <span className={s.fieldHint}>{hint}</span>}
    </label>
  );
}

export function Loading({ label = 'Загрузка...' }: { label?: string }) {
  return <div className={s.loader} role="status" aria-label={label}><LoaderCircle className={s.spinner} size={22} /> <span className="sr-only">{label}</span></div>;
}

export function EmptyState({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return <div className={s.status}><div className={s.statusIcon}><ImageOff size={23} /></div><h3>{title}</h3><p>{description}</p>{children}</div>;
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Произошла непредвиденная ошибка.';
  return <div className={s.status}><div className={s.statusIcon}><AlertCircle size={23} /></div><h3>Не удалось загрузить данные</h3><p>{message}</p>{onRetry && <Button variant="outline" onClick={onRetry}>Повторить</Button>}</div>;
}

export function Alert({ children }: { children: ReactNode }) {
  return <div className={s.alert} role="alert">{children}</div>;
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className={s.overlay} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label={title} className={s.dialog}>
        <div className={s.dialogHead}><h2>{title}</h2><button className={s.iconButton} aria-label="Закрыть" onClick={onClose}><X size={20} /></button></div>
        {children}
      </section>
    </div>
  );
}
