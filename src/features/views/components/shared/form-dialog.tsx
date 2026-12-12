import { FormEvent, ReactNode, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { hasOpenPopupInside } from './dialog.ts';
import './dialog.css';
import './form-controls.css';

interface FormDialogProps {
  title: string;
  submitLabel: string;
  canSubmit: boolean;
  /** Why the form can't be sent yet, as the button's tooltip. */
  blockedHint?: string;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
  /** The fields, and the error if there is one. */
  children: ReactNode;
}

/** The frame of the dialogs that create and edit a ladder: title, form and submit button. */
export function FormDialog({
  title,
  submitLabel,
  canSubmit,
  blockedHint,
  onSubmit,
  onClose,
  children,
}: Readonly<FormDialogProps>) {
  const panelRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content
          ref={panelRef}
          className="dialog-panel dialog-panel--form"
          aria-describedby={undefined}
          onEscapeKeyDown={(e) => {
            // Escape closes an open realm list first.
            if (hasOpenPopupInside(panelRef.current)) e.preventDefault();
          }}
        >
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">{title}</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={onSubmit}>
            <div className="form-content">{children}</div>

            <div className="dialog-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!canSubmit}
                title={canSubmit ? undefined : blockedHint}
              >
                {submitLabel}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
