import { useState } from 'react';
import { ClassicMode } from '@/features/views/api/view-types.ts';
import { useEntityRows } from '@/features/views/hooks/useEntityRows.ts';
import {
  CharacterRef,
  characterKey,
  isCompleteCharacter,
} from '@/games/wow/classic/model/character.ts';
import { verifyCharacter, verifyGuild } from '@/games/wow/classic/api/classic-entity-api.ts';

/** The characters being added to a ladder of `mode`, or the one guild it follows. */
export const useCharacterRows = (mode: ClassicMode, isGuild = false) => {
  const [trackedViewIds, setTrackedViewIds] = useState<Record<string, string>>({});

  const trackGuild = (guild: CharacterRef, viewId: string) =>
    setTrackedViewIds((prev) => ({ ...prev, [characterKey(guild)]: viewId }));

  const verifyGuildRow = async (row: CharacterRef) => {
    const { result, viewId } = await verifyGuild(row, mode);
    if (viewId) trackGuild(row, viewId);
    return result;
  };

  const entityRows = useEntityRows<CharacterRef>({
    emptyFields: () => ({ name: '', realm: '', region: 'eu' }),
    keyOf: (row) => (isCompleteCharacter(row) ? characterKey(row) : null),
    isBlank: ({ name, realm }) => !name.trim() && !realm,
    verify: isGuild ? verifyGuildRow : (row) => verifyCharacter(row, mode),
    growsOnVerify: !isGuild,
  });

  const guild = isGuild ? entityRows.addedRows[0] : undefined;

  return {
    ...entityRows,
    trackedViewId: (guild && trackedViewIds[characterKey(guild)]) ?? null,
    trackGuild,
  };
};
