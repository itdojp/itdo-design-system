import React, { useEffect, useId, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import clsx from 'clsx';
import { DialogProps } from './Dialog.types';
import './Dialog.css';

const dialogStack: string[] = [];

const registerDialog = (dialogId: string) => {
  if (!dialogStack.includes(dialogId)) {
    dialogStack.push(dialogId);
  }
};

const unregisterDialog = (dialogId: string) => {
  const index = dialogStack.indexOf(dialogId);
  if (index >= 0) {
    dialogStack.splice(index, 1);
  }
};

const isTopmostDialog = (dialogId: string) =>
  dialogStack.length > 0 && dialogStack[dialogStack.length - 1] === dialogId;

const isAvailable = (node: HTMLElement) => {
  if (node.matches(':disabled, input[type="hidden"]') || node.closest('[hidden], [inert], [aria-hidden="true"]')) {
    return false;
  }
  if (getComputedStyle(node).visibility !== 'visible') return false;
  if (typeof node.checkVisibility === 'function') return node.checkVisibility();
  for (let parent: HTMLElement | null = node; parent; parent = parent.parentElement) {
    if (getComputedStyle(parent).display === 'none') return false;
  }
  return true;
};

const getFocusableElements = (element: HTMLElement) => {
  const nodes = element.querySelectorAll<HTMLElement>(
    'a[href], button, textarea, input, select, summary, iframe, [tabindex], [contenteditable="true"]'
  );
  const candidates = Array.from(nodes).filter(
    (node) => (node.tabIndex >= 0 || (node.isContentEditable && !node.hasAttribute('tabindex'))) && isAvailable(node)
  );
  // A named radio group contributes one stop to the browser's Tab sequence.
  return candidates.filter((node) => {
    if (!(node instanceof HTMLInputElement) || node.type !== 'radio' || !node.name) return true;
    const group = candidates.filter((item) => item instanceof HTMLInputElement &&
      item.type === 'radio' && item.name === node.name && item.form === node.form);
    return node === (group.find((item) => item.matches(':checked')) ?? group[0]);
  });
};

let bodyLocks = 0;
let previousOverflow = '';

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  confirmAction,
  cancelAction,
  size = 'medium',
  scrollBehavior = 'dialog',
  closeOnOverlayClick = true,
  closeOnEsc = true,
  showCloseButton = true,
  portal = true,
  className,
  overlayClassName,
  initialFocusRef,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const options = useRef({ onClose, closeOnEsc, initialFocusRef });

  const titleId = useMemo(() => (title ? `itdo-dialog-title-${id}` : undefined), [id, title]);
  const descriptionId = useMemo(
    () => (description ? `itdo-dialog-desc-${id}` : undefined),
    [id, description]
  );

  // Updating a controlled field must not re-register the dialog or move focus.
  useEffect(() => {
    options.current = { onClose, closeOnEsc, initialFocusRef };
  }, [onClose, closeOnEsc, initialFocusRef]);

  useEffect(() => {
    if (!open || scrollBehavior !== 'body') return;
    if (bodyLocks++ === 0) {
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      if (--bodyLocks === 0) document.body.style.overflow = previousOverflow;
    };
  }, [open, scrollBehavior]);

  useEffect(() => {
    const dialogElement = dialogRef.current;
    if (!open || !dialogElement) return;
    registerDialog(id);

    const previousActive = document.activeElement as HTMLElement | null;
    const initial = options.current.initialFocusRef?.current;
    if (initial && dialogElement.contains(initial) && isAvailable(initial)) initial.focus();
    if (!dialogElement.contains(document.activeElement)) {
      (getFocusableElements(dialogElement)[0] ?? dialogElement).focus();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isTopmostDialog(id) || event.defaultPrevented || event.isComposing || event.keyCode === 229) {
        return;
      }

      if (event.key === 'Escape' && options.current.closeOnEsc && !event.repeat) {
        event.preventDefault();
        event.stopPropagation();
        options.current.onClose();
        return;
      }

      if (event.key === 'Tab') {
        const focusables = getFocusableElements(dialogElement);
        if (focusables.length === 0) {
          event.preventDefault();
          dialogElement.focus();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const current = document.activeElement as HTMLElement | null;
        const currentIndex = current ? focusables.indexOf(current) : -1;
        if (currentIndex === -1) {
          event.preventDefault();
          if (event.shiftKey) {
            last.focus();
          } else {
            first.focus();
          }
          return;
        }
        if (event.shiftKey && current === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && current === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const restore = isTopmostDialog(id);
      unregisterDialog(id);
      if (restore && previousActive?.isConnected) previousActive.focus();
    };
  }, [open, portal, id]);

  if (!open) return null;

  const content = (
    <div
      className={clsx(
        'itdo-dialog-overlay',
        {
          'itdo-dialog-overlay--scroll': scrollBehavior === 'body',
        },
        overlayClassName
      )}
      onClick={(event) => {
        if (closeOnOverlayClick && isTopmostDialog(id) && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={clsx('itdo-dialog', `itdo-dialog--${size}`, className, {
          'itdo-dialog--scrollable': scrollBehavior === 'dialog',
          'itdo-dialog--body-scroll': scrollBehavior === 'body',
        })}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        ref={dialogRef}
        tabIndex={-1}
      >
        {(title || description || showCloseButton) && (
          <div className="itdo-dialog__header">
            <div className="itdo-dialog__heading">
              {title && (
                <h2 id={titleId} className="itdo-dialog__title">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="itdo-dialog__description">
                  {description}
                </p>
              )}
            </div>
            {showCloseButton && (
              <button type="button" className="itdo-dialog__close" onClick={onClose} aria-label="Close dialog">
                ×
              </button>
            )}
          </div>
        )}

        {children != null && children !== false && (
          <div className="itdo-dialog__body" tabIndex={scrollBehavior === 'dialog' ? 0 : undefined}>
            {children}
          </div>
        )}

        {(footer || confirmAction || cancelAction) && (
          <div className="itdo-dialog__footer">
            {footer ?? (
              <div className="itdo-dialog__actions">
                {cancelAction}
                {confirmAction}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (portal) {
    return createPortal(content, document.body);
  }

  return content;
};
