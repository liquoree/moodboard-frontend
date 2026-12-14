import { useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, ImageOff, LoaderCircle, X } from 'lucide-react';
import s from './ui.module.scss';

export { SkeletonGrid } from './SkeletonGrid';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'normal' | 'small';
  full?: boolean;
};

export function Button({ variant = 'primary', size = 'normal', full, className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`${s.button} ${s[variant]} ${size === 'small' ? s.small : ''} ${full ? s.full : ''} ${className}`}
      {...props}
    />
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

export function Field({ label, hint, id, ...props }: FieldProps) {
  const fallbackId = useId();
  const fieldId = id || `field-${fallbackId}`;
  return (
    <label className={s.field} htmlFor={fieldId}>
      <span className={s.fieldLabel}>{label}</span>
      <input id={fieldId} className={s.fieldControl} {...props} />
      {hint && <span className={s.fieldHint}>{hint}</span>}
    </label>
  );
}

export function Loading({ label = 'Загрузка...' }: { label?: string }) {
  return (
    <div className={s.loader} role="status" aria-label={label}>
      <LoaderCircle className={s.spinner} size={22} />
      <span className="sr-only">{label}</span>
    </div>
  );
}

type EmptyStateProps = { title: string; description: string; children?: ReactNode };

export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <div className={s.status}>
      <div className={s.statusIcon}>
        <ImageOff size={23} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {children}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Произошла непредвиденная ошибка.';
  return (
    <div className={s.status} role="alert">
      <div className={s.statusIcon}>
        <AlertCircle size={23} />
      </div>
      <h3>Не удалось загрузить данные</h3>
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Повторить
        </Button>
      )}
    </div>
  );
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div className={s.alert} role="alert">
      {children}
    </div>
  );
}

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId();
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    dialog?.querySelector<HTMLElement>(focusableSelector)?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeRef.current();
      }
      if (event.key !== 'Tab' || !dialog) return;
      const controls = Array.from(dialog.querySelectorAll<HTMLElement>(focusableSelector));
      if (!controls.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, []);

  return createPortal(
    <div
      className={s.overlay}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeRef.current();
      }}
    >
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId} className={s.dialog}>
        <div className={s.dialogHead}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={s.iconButton} aria-label="Закрыть" onClick={() => closeRef.current()}>
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </div>,
    document.body,
  );
}
