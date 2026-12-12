import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/forever/model/character.ts';
import { useEditForeverViewForm } from '@/games/wow/forever/hooks/useEditForeverViewForm.ts';
import { CharacterRow } from '@/games/wow/forever/components/shared/character-row.tsx';
import { regionLabel } from '@/games/wow/constants/regions.ts';

interface EditForeverViewProps {
  characters: CharacterRef[];
  onClose: () => void;
  onSave: (characters: CharacterRef[]) => Promise<string | null>;
}

export function EditForeverView({ characters, onClose, onSave }: Readonly<EditForeverViewProps>) {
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
  } = useEditForeverViewForm(characters, onSave, onClose);

  return (
    <FormDialog
      title="Edit your ladder"
      submitLabel={isSubmitting ? 'Saving...' : 'Save'}
      canSubmit={canSave}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <EditMembersList
        label="Characters"
        members={members.map((member) => ({
          key: characterKey(member),
          name: formatCharacterName(member),
          meta: regionLabel(member.region),
          onRemove: () => removeMember(member),
        }))}
      />

      <div className="form-field">
        <label className="form-label">Add characters</label>
        <EntityRowsList>
          {rows.map((row, index) => (
            <CharacterRow
              key={row.id}
              character={row}
              status={row.status}
              canRemove={index < rows.length - 1}
              onChange={(changes) => updateRow(row.id, changes)}
              onVerify={() => verifyRow(row.id)}
              onRemove={() => removeRow(row.id)}
            />
          ))}
        </EntityRowsList>
      </div>

      {errorMessage && <p className="form-error">{errorMessage}</p>}
    </FormDialog>
  );
}
