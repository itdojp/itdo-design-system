import { useEffect, useId, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { Button } from '../../components/Button';
import { TaskProgress } from '../TaskProgress';
import type { AttachmentRecord } from '../../types';
import type { AttachmentFieldProps } from './AttachmentField.types';
import './AttachmentField.css';

const formatBytes = (size: number) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const defaultStatusLabel = (status: AttachmentRecord['status']) => {
  switch (status) {
    case 'queued':
      return 'Queued';
    case 'uploading':
      return 'Uploading';
    case 'virus_scanning':
      return 'Virus scanning';
    case 'uploaded':
      return 'Uploaded';
    case 'failed':
      return 'Failed';
    default:
      return status;
  }
};

const isPreviewable = (attachment: AttachmentRecord) =>
  attachment.status === 'uploaded' &&
  (attachment.kind === 'file' || Boolean(attachment.previewUrl));

function RetryAttachment({ onRetry, label, failure, description }: {
  onRetry?: (button: HTMLButtonElement) => unknown;
  label: string;
  failure: string;
  description: string;
}) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Button
        type="button"
        size="small"
        variant="secondary"
        aria-describedby={description}
        aria-disabled={pending || undefined}
        aria-busy={pending}
        disabled={!onRetry}
        onClick={async (event) => {
          if (!onRetry || pending) return;
          setFailed(false);
          try {
            const result = onRetry(event.currentTarget);
            if (result && typeof (result as PromiseLike<unknown>).then === 'function') {
              setPending(true);
              await result;
            }
          } catch {
            setFailed(true);
          } finally {
            setPending(false);
          }
        }}
      >
        {label}
      </Button>
      {failed && <p role="alert" className="itdo-attachment-field__error">{failure}</p>}
    </>
  );
}

export const AttachmentField = ({
  attachments,
  selectedPreviewId,
  maxFileSizeBytes,
  className,
  emptyState,
  labels,
  onAddFiles,
  onRetryAttachment,
  onRemoveAttachment,
  onSelectPreview,
}: AttachmentFieldProps) => {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const lastAction = useRef<{ button: HTMLButtonElement; id: string; index: number } | null>(null);

  useEffect(() => {
    const action = lastAction.current;
    if (!action || action.button.isConnected) return;
    lastAction.current = null;
    if (document.activeElement !== document.body) return;
    const current = attachments.findIndex((item) => item.id === action.id);
    const index = current >= 0 ? current : Math.min(action.index, attachments.length - 1);
    const row = list.current?.children[index] as HTMLElement | undefined;
    (row ?? heading.current)?.focus();
  }, [attachments]);
  const resolvedLabels = {
    title: labels?.title ?? 'Attachments',
    addFiles: labels?.addFiles ?? 'Add files',
    retry: labels?.retry ?? 'Retry',
    retryFailed: labels?.retryFailed ?? 'Retry failed. Check the connection and try again.',
    remove: labels?.remove ?? 'Remove',
    selectPreview: labels?.selectPreview ?? 'Preview',
    previewTitle: labels?.previewTitle ?? 'Preview',
    previewUploadPending:
      labels?.previewUploadPending ?? 'Preview is available after upload is completed.',
    empty: labels?.empty ?? 'No files attached.',
    maxSizeWarning:
      labels?.maxSizeWarning ??
      ((fileName: string) => `${fileName} exceeds maximum file size.`),
    statusLabel: labels?.statusLabel ?? defaultStatusLabel,
  };

  const selectedAttachment = useMemo(() => {
    if (selectedPreviewId) {
      return attachments.find((attachment) => attachment.id === selectedPreviewId);
    }
    return attachments.find((attachment) => isPreviewable(attachment)) ?? attachments[0];
  }, [attachments, selectedPreviewId]);

  return (
    <section className={clsx('itdo-attachment-field', className)}>
      <header className="itdo-attachment-field__header">
        <h3 ref={heading} tabIndex={-1}>{resolvedLabels.title}</h3>
        <button
          type="button"
          className="itdo-attachment-field__upload-button"
          onClick={() => inputRef.current?.click()}
          disabled={!onAddFiles}
        >
          {resolvedLabels.addFiles}
        </button>
        <input
          id={inputId}
          ref={inputRef}
          className="itdo-attachment-field__input"
          type="file"
          aria-label={resolvedLabels.addFiles}
          multiple
          disabled={!onAddFiles}
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length > 0) {
              onAddFiles?.(files);
            }
            event.currentTarget.value = '';
          }}
        />
      </header>

      <div className="itdo-attachment-field__body">
        <ul className="itdo-attachment-field__list" ref={list}>
          {attachments.length === 0 && (
            <li className="itdo-attachment-field__empty">
              {emptyState ?? <p>{resolvedLabels.empty}</p>}
            </li>
          )}

          {attachments.map((attachment, index) => {
            const showMaxSizeWarning =
              maxFileSizeBytes !== undefined && attachment.size > maxFileSizeBytes;
            const isSelected = selectedAttachment?.id === attachment.id;
            const nameId = `${inputId}-name-${index}`;
            const errorId = `${inputId}-error-${index}`;
            const status = resolvedLabels.statusLabel(attachment.status);
            const remember = (button: HTMLButtonElement) => {
              if (document.activeElement === button) lastAction.current = { button, id: attachment.id, index };
            };

            return (
              <li
                key={attachment.id}
                tabIndex={-1}
                aria-describedby={`${nameId} ${nameId}-state`}
                className={clsx('itdo-attachment-field__item', {
                  'is-selected': isSelected,
                })}
              >
                <div className="itdo-attachment-field__meta">
                  <button
                    type="button"
                    id={nameId}
                    className="itdo-attachment-field__name"
                    onClick={() => onSelectPreview?.(attachment.id)}
                    disabled={!isPreviewable(attachment) || !onSelectPreview}
                  >
                    {attachment.name}
                  </button>
                  <p>{formatBytes(attachment.size)}</p>
                  <span
                    className={clsx('itdo-attachment-field__status', `is-${attachment.status}`)}
                    role={attachment.status === 'failed' && attachment.errorMessage ? undefined : 'status'}
                    aria-atomic="true"
                  >
                    <span className="itdo-attachment-field__sr-only">({attachment.name}) </span>
                    <span id={`${nameId}-state`}>{status}</span>
                  </span>
                </div>

                {attachment.status === 'uploading' && (
                  <TaskProgress label={`${status} ${attachment.name}`} value={attachment.progress} />
                )}

                {attachment.status === 'failed' && attachment.errorMessage && (
                  <p className="itdo-attachment-field__error" role="alert">
                    <span className="itdo-attachment-field__sr-only">({attachment.name}) </span>
                    <span id={errorId}>{attachment.errorMessage}</span>
                  </p>
                )}

                {showMaxSizeWarning && (
                  <p className="itdo-attachment-field__warning" role="alert">
                    {resolvedLabels.maxSizeWarning(attachment.name)}
                  </p>
                )}

                <div className="itdo-attachment-field__actions">
                  {attachment.status === 'failed' && (
                    <RetryAttachment
                      label={resolvedLabels.retry}
                      failure={resolvedLabels.retryFailed}
                      description={attachment.errorMessage ? `${nameId} ${errorId}` : nameId}
                      onRetry={onRetryAttachment && ((button) => {
                        remember(button);
                        return onRetryAttachment(attachment.id);
                      })}
                    />
                  )}
                  {isPreviewable(attachment) && (
                    <Button
                      type="button"
                      aria-describedby={nameId}
                      size="small"
                      variant="secondary"
                      onClick={() => onSelectPreview?.(attachment.id)}
                      disabled={!onSelectPreview}
                    >
                      {resolvedLabels.selectPreview}
                    </Button>
                  )}
                  <Button
                    type="button"
                    aria-describedby={nameId}
                    size="small"
                    variant="secondary"
                    onClick={(event) => {
                      remember(event.currentTarget);
                      onRemoveAttachment?.(attachment.id);
                    }}
                    disabled={!onRemoveAttachment}
                  >
                    {resolvedLabels.remove}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="itdo-attachment-field__preview" aria-live="polite">
          <h4>{resolvedLabels.previewTitle}</h4>
          {!selectedAttachment && <p>{resolvedLabels.empty}</p>}
          {selectedAttachment && !isPreviewable(selectedAttachment) && (
            <p>{resolvedLabels.previewUploadPending}</p>
          )}

          {selectedAttachment && isPreviewable(selectedAttachment) && selectedAttachment.kind === 'image' && (
            <img
              src={selectedAttachment.previewUrl}
              alt={`${selectedAttachment.name} preview`}
              className="itdo-attachment-field__preview-image"
            />
          )}

          {selectedAttachment && isPreviewable(selectedAttachment) && selectedAttachment.kind === 'pdf' && (
            <iframe
              src={selectedAttachment.previewUrl}
              title={`${selectedAttachment.name} preview`}
              className="itdo-attachment-field__preview-frame"
              sandbox=""
              referrerPolicy="no-referrer"
            />
          )}

          {selectedAttachment && isPreviewable(selectedAttachment) && selectedAttachment.kind === 'file' && (
            <div className="itdo-attachment-field__preview-generic">
              <p>{selectedAttachment.name}</p>
              <p>{selectedAttachment.mimeType}</p>
              <p>{formatBytes(selectedAttachment.size)}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
