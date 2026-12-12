import { ClassicMode } from '@/features/views/api/view-types.ts';
import { useEditEntitiesForm } from '@/features/views/hooks/useEditEntitiesForm.ts';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/classic/model/character.ts';
import { useCharacterRows } from '@/games/wow/classic/hooks/useCharacterRows.ts';

export function useEditClassicViewForm(
  members: CharacterRef[],
  mode: ClassicMode,
  onSave: (characters: CharacterRef[]) => Promise<string | null>,
  onClose: () => void,
) {
  const entityRows = useCharacterRows(mode);
  const form = useEditEntitiesForm(members, onSave, onClose, {
    entityRows,
    key: characterKey,
    toEntity: toCharacterRef,
    formatEntity: formatCharacterName,
    formatRow: formatCharacterName,
    notFoundHint: NOT_FOUND_HINT,
  });

  // A Hardcore name can be taken again after its death, but saving tells characters apart by name:
  // the dead one out and the new one in, at once, would look like no change.
  const isIn = (list: CharacterRef[], row: CharacterRef) =>
    list.some((member) => characterKey(member) === characterKey(row));
  const replacement = entityRows.addedRows.find(
    (row) => isIn(members, row) && !isIn(form.members, row),
  );

  return {
    ...form,
    canSave: form.canSave && !replacement,
    errorMessage: replacement
      ? `${formatCharacterName(replacement)} is being removed: save first, then add the new one.`
      : form.errorMessage,
    rows: entityRows.rows,
    updateRow: entityRows.updateRow,
    verifyRow: entityRows.verifyRow,
    removeRow: entityRows.removeRow,
  };
}
