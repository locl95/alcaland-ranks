import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { characterKey } from '@/games/wow/retail/utils.ts';
import { useEditViewForm } from '@/games/wow/retail/hooks/useEditViewForm.ts';
import { CharacterRow } from '@/games/wow/retail/components/shared/character-row.tsx';
import { EditMember } from './edit-member.tsx';

interface EditViewProps {
  characters: WowProfile[];
  onClose: () => void;
  onSave: (characters: WowProfile[]) => Promise<string | null>;
}

export function EditView({ characters, onClose, onSave }: Readonly<EditViewProps>) {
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
  } = useEditViewForm(characters, onSave, onClose);

  const byScore = [...members].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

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
        members={byScore.map((member) => ({
          key: characterKey(member),
          name: member.name,
          content: <EditMember character={member} />,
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
