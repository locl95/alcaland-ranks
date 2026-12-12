import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { EditMembersList } from '@/features/views/components/shared/edit-members-list.tsx';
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
    <FormDialog
      title="Edit your ladder"
      submitLabel={isSubmitting ? 'Saving...' : 'Save'}
      canSubmit={canSave}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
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
        <EntityRowsList>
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
        </EntityRowsList>
      </div>

      {errorMessage && <p className="form-error">{errorMessage}</p>}
    </FormDialog>
  );
}
