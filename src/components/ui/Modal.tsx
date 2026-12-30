import React, { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import './Modal.css';

export type ModalVariant = 'dialog' | 'sheet';
export type ModalTheme = 'dark' | 'light';

type ModalProps = {
  onClose: () => void;
  title?: string;
  header?: React.ReactNode;
  labelledBy?: string;
  ariaLabel?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  variant?: ModalVariant;
  theme?: ModalTheme;
  className?: string;
  bodyClassName?: string;
};

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

const getFocusable = (root: HTMLElement): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(element => {
    if (element.hasAttribute('disabled') || element.hasAttribute('hidden')) return false;
    if (element.getAttribute('aria-hidden') === 'true') return false;
    return true;
  });

const Modal: React.FC<ModalProps> = ({
  onClose,
  title,
  header,
  labelledBy,
  ariaLabel,
  children,
  footer,
  variant = 'dialog',
  theme = 'dark',
  className = '',
  bodyClassName = '',
}) => {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const labelId = labelledBy ?? (title ? titleId : undefined);

  useBodyScrollLock(true);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusable(panel);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey) {
        if (active === first || active === panel || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  const handleBackdropMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    <div
      className={`modal-backdrop modal-backdrop--${variant}`}
      onMouseDown={handleBackdropMouseDown}
      role="presentation"
    >
      <div
        ref={panelRef}
        className={`modal-panel modal-panel--${variant} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        aria-label={labelId ? undefined : ariaLabel}
        data-theme={theme}
        tabIndex={-1}
      >
        <div className="modal-panel__header">
          {header ?? <h2 id={titleId} className="modal-panel__title">{title}</h2>}
          <button
            type="button"
            className="modal-panel__close"
            aria-label="Закрыть"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </div>
        <div className={`modal-panel__body ${bodyClassName}`.trim()}>{children}</div>
        {footer && <div className="modal-panel__footer">{footer}</div>}
      </div>
    </div>,
    document.body
  );
};

export default Modal;
