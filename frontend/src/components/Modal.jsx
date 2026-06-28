import React, { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';

// Reusable accessible Modal component
// Features:
// - Renders into a portal (document.body)
// - Locks body scroll while open
// - Closes on overlay click and Escape key
// - Traps focus inside the modal
// - Simple size prop: sm | md | lg | full

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'area[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable]',
  '[tabindex]:not([tabindex^="-"] )',
].join(',');

const sizeClass = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-4xl',
  full: 'w-full h-full max-w-none',
};

const Modal = ({
  open,
  onClose,
  children,
  title,
  size = 'md',
  closeOnOverlayClick = true,
  className = '',
  ariaLabel,
  hideHeader = false,
}) => {
  const overlayRef = useRef(null);
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);

  // Lock body scroll when modal is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Save previous focus and move focus into modal
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement;

    // Focus first focusable element or the dialog container
    const focusable = dialogRef.current?.querySelectorAll(FOCUSABLE_SELECTORS);
    if (focusable && focusable.length > 0) {
      focusable[0].focus();
    } else {
      // give focus to the dialog for screen readers
      dialogRef.current?.setAttribute('tabindex', '-1');
      dialogRef.current?.focus();
    }

    return () => {
      try {
        if (previouslyFocused.current && previouslyFocused.current.focus) previouslyFocused.current.focus();
      } catch (e) {
        // ignore
      }
    };
  }, [open]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
        return;
      }

      if (e.key === 'Tab') {
        // Focus trap
        const focusable = dialogRef.current?.querySelectorAll(FOCUSABLE_SELECTORS);
        if (!focusable || focusable.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    },
    [onClose]
  );

  if (!open) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-sm`}
      role="presentation"
      onMouseDown={(e) => {
        if (!closeOnOverlayClick) return;
        if (e.target === overlayRef.current) {
          onClose?.();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={title ? 'modal-title' : undefined}
        onKeyDown={handleKeyDown}
        className={`relative w-full ${sizeClass[size] || sizeClass.md} mx-auto ${className}`}
        style={{ outline: 'none' }}
      >
        <div className={`rounded-xl shadow-2xl bg-white dark:bg-gray-800 border dark:border-gray-700 overflow-hidden`}>
          {!hideHeader && (
            <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
              {title ? (
                <h3 id="modal-title" className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {title}
                </h3>
              ) : (
                <div />
              )}
              <button
                onClick={() => onClose?.()}
                aria-label="Close modal"
                className="inline-flex items-center justify-center p-1 text-gray-500 rounded hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}

          <div className="p-4 max-h-[85vh] overflow-auto">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default Modal;
