import { ClassicMode } from '@/features/views/api/view-types.ts';
import { useEntityRows } from '@/features/views/hooks/useEntityRows.ts';
import {
  CharacterRef,
  characterKey,
  isCompleteCharacter,
} from '@/games/wow/classic/model/character.ts';
import { verifyCharacter } from '@/games/wow/classic/api/classic-entity-api.ts';

/** The characters being added to a ladder of `mode`. */
export const useCharacterRows = (mode: ClassicMode) =>
  useEntityRows<CharacterRef>({
    emptyFields: () => ({ name: '', realm: '', region: 'eu' }),
    keyOf: (row) => (isCompleteCharacter(row) ? characterKey(row) : null),
    isBlank: ({ name, realm }) => !name.trim() && !realm,
    verify: (row) => verifyCharacter(row, mode),
    growsOnVerify: true,
  });
