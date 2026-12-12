import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import '@/features/views/components/shared/dialog.css';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
import '@/features/views/components/shared/form-controls.css';
import { RiotId } from '@/games/lol/model/riot-id.ts';
import { useEditLolViewForm } from '@/games/lol/hooks/useEditLolViewForm.ts';
import { RiotIdRow } from '@/games/lol/components/shared/riot-id-row.tsx';

interface EditLolViewProps {
  players: RiotId[];
  onClose: () => void;
  onSave: (players: RiotId[]) => Promise<string | null>;
}

export function EditLolView({ players, onClose, onSave }: Readonly<EditLolViewProps>) {
  const {
    members,
    rows,
    canSave,
    errorMessage,
    isSubmitting,
    removeMember,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  } = useEditLolViewForm(players, onSave, onClose);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay" />
        <Dialog.Content className="dialog-panel dialog-panel--form" aria-describedby={undefined}>
          <div className="dialog-header">
            <Dialog.Title className="dialog-title">Edit your ladder</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={handleSubmit}>
            <div className="form-content">
              <EditMembersList
                label="Players"
                members={members.map((member) => ({
                  key: `${member.name}#${member.tag}`,
                  name: `${member.name}#${member.tag}`,
                  onRemove: () => removeMember(member),
                }))}
              />

              <div className="form-field">
                <label className="form-label">Add players</label>
                {rows.map((row, index) => (
                  <RiotIdRow
                    key={row.id}
                    riotId={row.riotId}
                    status={row.status}
                    canRemove={index < rows.length - 1}
                    onChange={(riotId) => updateRow(row.id, riotId)}
                    onVerify={() => verifyRow(row.id)}
                    onRemove={() => removeRow(row.id)}
                  />
                ))}
              </div>

              {errorMessage && <p className="form-error">{errorMessage}</p>}
            </div>

            <div className="dialog-footer">
              <button type="submit" className="btn btn-primary" disabled={!canSave}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
