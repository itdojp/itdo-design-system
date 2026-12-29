import { useEffect, useId, useRef, useState } from 'react';
import clsx from 'clsx';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { Input } from '../../components/Input';
import { ConfirmActionDialogProps } from './ConfirmActionDialog.types';
import './ConfirmActionDialog.css';

export const ConfirmActionDialog: React.FC<ConfirmActionDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  requireReason = false,
  reasonLabel = 'Reason',
  reasonRequired = true,
  reasonPlaceholder = 'Provide a reason',
  onConfirm,
  onCancel,
  confirmDisabled = false,
  className,
}) => {
  const formId = useId();
  const reasonRef = useRef<HTMLInputElement>(null);
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!open) {
      setReason('');
    }
  }, [open]);

  const shouldRequireReason = requireReason && reasonRequired;

  const isConfirmDisabled = confirmDisabled || (shouldRequireReason && reason.trim().length === 0);

  const handleConfirm = () => {
    if (isConfirmDisabled) {
      return;
    }
    if (requireReason) {
      const trimmedReason = reason.trim();
      const reasonValue = trimmedReason.length > 0 ? trimmedReason : undefined;
      onConfirm({ reason: reasonValue });
      return;
    }
    onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={onCancel}
      initialFocusRef={reasonRef}
      title={title}
      description={description}
      className={clsx('itdo-confirm-action-dialog', `itdo-confirm-action-dialog--${tone}`, className)}
      confirmAction={
        <Button
          type={requireReason ? 'submit' : 'button'}
          form={requireReason ? formId : undefined}
          onClick={requireReason ? undefined : handleConfirm}
          variant={tone === 'danger' ? 'danger' : 'primary'}
          disabled={isConfirmDisabled}
        >
          {confirmLabel}
        </Button>
      }
      cancelAction={
        <Button type="button" variant="secondary" onClick={onCancel}>
          {cancelLabel}
        </Button>
      }
    >
      {requireReason && (
        <form
          id={formId}
          className="itdo-confirm-action-dialog__form"
          onSubmit={(event) => {
            event.preventDefault();
            event.stopPropagation();
            handleConfirm();
          }}
        >
          <Input
            label={reasonLabel}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={reasonPlaceholder}
            required={shouldRequireReason}
            fullWidth
            ref={reasonRef}
          />
        </form>
      )}
    </Dialog>
  );
};
