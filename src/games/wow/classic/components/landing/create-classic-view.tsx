import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { hasOpenPopupInside } from '@/features/views/components/shared/dialog.ts';
import '@/features/views/components/shared/dialog.css';
import '@/features/views/components/shared/form-controls.css';
import { useCreateClassicViewForm } from '@/games/wow/classic/hooks/useCreateClassicViewForm.ts';
import { CharacterRow } from '@/games/wow/classic/components/shared/character-row.tsx';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';
import { ClassicModeToggle } from './classic-mode-toggle.tsx';
import './create-classic-view.css';

export function CreateClassicView({ onClose, onCreateView }: Readonly<CreateDialogProps>) {
  const {
    name,
    setName,
    mode,
    selectMode,
    contents,
    selectContents,
    rows,
    canSubmit,
    errorMessage,
    trackedViewId,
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
              <div className="classic-create-toggles">
                <ClassicModeToggle mode={mode} onSelect={selectMode} />
                <CreateModeToggle mode={contents} onSelect={selectContents} />
              </div>

              {contents === 'characters' && (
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
              )}

              {rows.map((row, index) => (
                <CharacterRow
                  key={row.id}
                  character={row}
                  mode={mode}
                  status={row.status}
                  canRemove={index < rows.length - 1}
                  isGuild={contents === 'guild'}
                  onChange={(changes) => updateRow(row.id, changes)}
                  onVerify={() => verifyRow(row.id)}
                  onRemove={() => removeRow(row.id)}
                />
              ))}

              {contents === 'guild' && (
                <p className="form-hint">The whole roster is pulled in for you.</p>
              )}

              {errorMessage && (
                <p className="form-error">
                  {errorMessage}
                  {trackedViewId && (
                    <>
                      {' '}
                      <Link to={`/wow-classic/${trackedViewId}`}>Go to it</Link>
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
                    : contents === 'guild'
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
