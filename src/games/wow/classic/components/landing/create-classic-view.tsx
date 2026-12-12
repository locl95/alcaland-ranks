import { Link } from 'react-router-dom';
import { CreateDialogProps } from '@/features/views/components/views-page/views-page.tsx';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { EntityRowsList } from '@/features/views/components/shared/entity-rows-list.tsx';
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

  return (
    <FormDialog
      title="Create new Classic ladder"
      submitLabel={isSubmitting ? 'Creating...' : 'Create'}
      canSubmit={canSubmit}
      blockedHint={
        contents === 'guild' ? 'Add a guild' : 'Name the ladder and add at least one character'
      }
      onSubmit={handleSubmit}
      onClose={onClose}
    >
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

      <EntityRowsList>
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
      </EntityRowsList>

      {contents === 'guild' && <p className="form-hint">The whole roster is pulled in for you.</p>}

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
    </FormDialog>
  );
}
