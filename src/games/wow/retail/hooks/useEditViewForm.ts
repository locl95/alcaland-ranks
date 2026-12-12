import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { useEditEntitiesForm } from '@/features/views/hooks/useEditEntitiesForm.ts';
import {
  CharacterFields,
  toEntity,
  useCharacterRows,
} from '@/games/wow/retail/hooks/useCharacterRows.ts';
import { characterKey, NOT_FOUND_HINT } from '@/games/wow/retail/utils.ts';

const NEW_ID = 0;

/** A character just added: the ladder lists it, scoreless, until the backend has synced it. */
const toProfile = (fields: CharacterFields): WowProfile => ({
  ...toEntity(fields),
  id: NEW_ID,
  score: null,
  class: '',
  spec: '',
  quantile: 0,
  race: '',
  faction: '',
  equippedItemLevel: 0,
  alias: null,
  mythicPlusBestRuns: [],
  mythicPlusRanks: {
    overall: { world: 0, region: 0, realm: 0 },
    class: { world: 0, region: 0, realm: 0 },
    specs: [],
  },
  mythicPlusRecentRuns: [],
});

const formatName = ({ name }: { name: string }) => name.trim();

export function useEditViewForm(
  characters: WowProfile[],
  onSave: (characters: WowProfile[]) => Promise<string | null>,
  onClose: () => void,
) {
  const entityRows = useCharacterRows();

  // The ladder tells its rows apart by id. The backend only issues positive ones, so the new
  // characters take negative ones until they have their own.
  const saveWithIds = (edited: WowProfile[]) =>
    onSave(edited.map((c, i) => (c.id === NEW_ID ? { ...c, id: -(i + 1) } : c)));

  const form = useEditEntitiesForm(characters, saveWithIds, onClose, {
    entityRows,
    key: characterKey,
    toEntity: toProfile,
    formatEntity: formatName,
    formatRow: formatName,
    notFoundHint: NOT_FOUND_HINT,
  });

  return {
    ...form,
    rows: entityRows.rows,
    updateRow: entityRows.updateRow,
    verifyRow: entityRows.verifyRow,
    removeRow: entityRows.removeRow,
  };
}
