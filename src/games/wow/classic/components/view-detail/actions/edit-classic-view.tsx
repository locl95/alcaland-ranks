import { ClassicMode } from '@/features/views/api/view-types.ts';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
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
          meta: `${toRealmLabel(member.realm, member.region)} (${regionLabel(member.region)})`,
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
              mode={mode}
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
