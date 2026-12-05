import { useState } from 'react';
import { useEntityRows } from '@/features/views/hooks/useEntityRows.ts';
import {
  CharacterRef,
  characterKey,
  isCompleteCharacter,
} from '@/games/wow/forever/model/character.ts';
import { verifyCharacter, verifyGuild } from '@/games/wow/forever/api/forever-entity-api.ts';

/** A guild row is a single one, named by name + region; its surname stays empty. */
const guildId = ({ name, region }: CharacterRef): string =>
  `${name.trim().toLowerCase()}|${region.toLowerCase()}`;

const guildKey = (row: CharacterRef): string | null => (row.name.trim() ? guildId(row) : null);

export const useCharacterRows = (isGuild = false) => {
  const [trackedViewIds, setTrackedViewIds] = useState<Record<string, string>>({});

  const trackGuild = (guild: CharacterRef, viewId: string) =>
    setTrackedViewIds((prev) => ({ ...prev, [guildId(guild)]: viewId }));

  const verifyGuildRow = async (row: CharacterRef) => {
    const { result, viewId } = await verifyGuild(row);
    if (viewId) trackGuild(row, viewId);
    return result;
  };

  const entityRows = useEntityRows<CharacterRef>({
    emptyFields: () => ({ name: '', surname: '', region: 'eu' }),
    keyOf: (row) => (isGuild ? guildKey(row) : isCompleteCharacter(row) ? characterKey(row) : null),
    isBlank: ({ name, surname }) => !name.trim() && !surname.trim(),
    verify: isGuild ? verifyGuildRow : verifyCharacter,
    growsOnVerify: !isGuild,
  });

  const guild = isGuild ? entityRows.addedRows[0] : undefined;

  return {
    ...entityRows,
    trackedViewId: (guild && trackedViewIds[guildId(guild)]) ?? null,
    trackGuild,
  };
};
