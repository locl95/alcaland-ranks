import { Link } from 'react-router-dom';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
import { View } from '@/features/views/model/view.ts';
import { CharacterRow } from '@/games/wow/retail/components/shared/character-row.tsx';
import { useCreateViewForm } from '@/games/wow/retail/hooks/useCreateViewForm.ts';
import { CreateModeToggle } from '@/games/wow/components/create-mode-toggle.tsx';

interface CreateViewDialogProps {
  onClose: () => void;
  onCreateView: (newView: View) => void;
}

export function CreateWowView({ onClose, onCreateView }: Readonly<CreateViewDialogProps>) {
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
  } = useCreateViewForm(onClose, onCreateView);

  return (
    <FormDialog
      title="Create new m+ ladder"
      submitLabel={isSubmitting ? 'Creating...' : 'Create'}
      canSubmit={canSubmit}
      blockedHint={
        mode === 'guild' ? 'Add a guild' : 'Name the ladder and add at least one character'
      }
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <CreateModeToggle mode={mode} onSelect={selectMode} />

      {mode === 'characters' && (
        <div className="form-field">
          <label className="form-label">Ladder name</label>
          <input
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Main Push Team"
          />
        </div>
      )}

      <EntityRowsList>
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
      </EntityRowsList>

      {mode === 'guild' && <p className="form-hint">The whole roster is pulled in for you.</p>}

      {errorMessage && (
        <p className="form-error">
          {errorMessage}
          {trackedViewId && (
            <>
              {' '}
              <Link to={`/wow/${trackedViewId}`}>Go to it</Link>
            </>
          )}
        </p>
      )}
    </FormDialog>
  );
}
