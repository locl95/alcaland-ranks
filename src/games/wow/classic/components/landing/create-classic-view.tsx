import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { hasOpenPopupInside } from '@/features/views/components/shared/dialog.ts';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import { useCreateClassicViewForm } from '@/games/wow/classic/hooks/useCreateClassicViewForm.ts';
import { CharacterRow } from '@/games/wow/classic/components/shared/character-row.tsx';
import { ClassicModeToggle } from './classic-mode-toggle.tsx';

export function CreateClassicView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const {
    name,
    setName,
    mode,
    selectMode,
    rows,
    canSubmit,
    errorMessage,
    isSubmitting,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  } = useCreateClassicViewForm(onClose, onCreateView);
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
            if (hasOpenPopupInside(panelRef.current)) e.preventDefault();
          }}
        >
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">Create new Classic ladder</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={handleSubmit}>
            <div className="form-content">
              <ClassicModeToggle mode={mode} onSelect={selectMode} />

              <div className="form-field">
                <label className="form-label" htmlFor="classic-ladder-name">
                  Ladder name
                </label>
                <input
                  id="classic-ladder-name"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., One life crew"
                />
              </div>

              {rows.map((row, index) => (
                <CharacterRow
                  key={row.id}
                  character={row}
                  mode={mode}
                  status={row.status}
                  canRemove={index < rows.length - 1}
                  onChange={(changes) => updateRow(row.id, changes)}
                  onVerify={() => verifyRow(row.id)}
                  onRemove={() => removeRow(row.id)}
                />
              ))}

              {errorMessage && <p className="form-error">{errorMessage}</p>}
            </div>

            <div className="dialog-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!canSubmit}
                title={canSubmit ? undefined : 'Name the ladder and add at least one character'}
              >
                {isSubmitting ? 'Creating...' : 'Create'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
