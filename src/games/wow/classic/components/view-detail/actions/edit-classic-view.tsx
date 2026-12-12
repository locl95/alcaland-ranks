import { useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { ClassicMode } from '@/features/views/api/view-types.ts';
import { hasOpenPopupInside } from '@/features/views/components/shared/dialog.ts';
import '@/features/views/components/shared/dialog.css';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
import '@/features/views/components/shared/form-controls.css';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/classic/model/character.ts';
import { useEditClassicViewForm } from '@/games/wow/classic/hooks/useEditClassicViewForm.ts';
import { CharacterRow } from '@/games/wow/classic/components/shared/character-row.tsx';
import { toRealmLabel } from '@/games/wow/classic/constants/realms.ts';
import { regionLabel } from '@/games/wow/constants/regions.ts';

interface EditClassicViewProps {
  characters: CharacterRef[];
  mode: ClassicMode;
  onClose: () => void;
  onSave: (characters: CharacterRef[]) => Promise<string | null>;
}

export function EditClassicView({
  characters,
  mode,
  onClose,
  onSave,
}: Readonly<EditClassicViewProps>) {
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
  } = useEditClassicViewForm(characters, mode, onSave, onClose);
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
            <Dialog.Title className="dialog-title">Edit your ladder</Dialog.Title>
            <Dialog.Close className="dialog-close-btn" aria-label="Close">
              <X size={20} />
            </Dialog.Close>
          </div>

          <form className="dialog-form" onSubmit={handleSubmit}>
            <div className="form-content">
              <EditMembersList
                label="Characters"
                members={members.map((member) => ({
                  key: characterKey(member),
                  name: formatCharacterName(member),
                  meta: `${toRealmLabel(member.realm, member.region)} (${regionLabel(member.region)})`,
                  onRemove: () => removeMember(member),
                }))}
              />

              <div className="form-field">
                <label className="form-label">Add characters</label>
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
