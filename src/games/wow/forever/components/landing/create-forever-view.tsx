import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import { useCreateForeverViewForm } from '@/games/wow/forever/hooks/useCreateForeverViewForm.ts';
import { CharacterRow } from '@/games/wow/forever/components/shared/character-row.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';

export function CreateForeverView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const {
    name,
    setName,
    mode,
    selectMode,
    rows,
    canSubmit,
    errorMessage,
    trackedViewId,
    isSubmitting,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  } = useCreateForeverViewForm(onClose, onCreateView);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form" aria-describedby={undefined}>
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">Create new Forever ladder</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={handleSubmit}>
            <div className="form-content">
              <CreateModeToggle mode={mode} onSelect={selectMode} />

              {mode === 'characters' && (
                <div className="form-field">
                  <label className="form-label">Ladder name</label>
                  <input
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Fresh start crew"
                  />
                </div>
              )}

              {rows.map((row, index) => (
                <CharacterRow
                  key={row.id}
                  character={row}
                  status={row.status}
                  canRemove={index < rows.length - 1}
                  isGuild={mode === 'guild'}
                  onChange={(changes) => updateRow(row.id, changes)}
                  onVerify={() => verifyRow(row.id)}
                  onRemove={() => removeRow(row.id)}
                />
              ))}

              {mode === 'guild' && (
                <p className="form-hint">The whole roster is pulled in for you.</p>
              )}

              {errorMessage && (
                <p className="form-error">
                  {errorMessage}
                  {trackedViewId && (
                    <>
                      {' '}
                      <Link to={`/wow-forever/${trackedViewId}`}>Go to it</Link>
                    </>
                  )}
                </p>
              )}
            </div>

            <div className="dialog-footer">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={!canSubmit}
                title={
                  canSubmit
                    ? undefined
                    : mode === 'guild'
                      ? 'Add a guild'
                      : 'Name the ladder and add at least one character'
                }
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
