import { useState } from 'react';
import { useEntityRows } from '@/features/views/hooks/useEntityRows.ts';
import { entityKey, verifyEntity, verifyGuild } from '@/games/wow/retail/api/wow-entity-api.ts';

export interface CharacterFields {
  name: string;
  /** A slug. */
  realm: string;
  region: string;
}

export const toEntity = ({ name, region, realm }: CharacterFields): CharacterFields => ({
  name: name.trim(),
  region,
  realm,
});

/** The characters being added to a ladder, or the one guild it follows. */
export const useCharacterRows = (isGuild = false) => {
  const [trackedViewIds, setTrackedViewIds] = useState<Record<string, string>>({});

  const trackGuild = (guild: CharacterFields, viewId: string) =>
    setTrackedViewIds((prev) => ({ ...prev, [entityKey(guild)]: viewId }));

  const verifyGuildRow = async (fields: CharacterFields) => {
    const { result, viewId } = await verifyGuild(toEntity(fields));
    if (viewId) trackGuild(fields, viewId);
    return result;
  };

  const entityRows = useEntityRows<CharacterFields>({
    emptyFields: () => ({ name: '', realm: '', region: 'eu' }),
    keyOf: (fields) => (fields.name.trim() && fields.realm ? entityKey(fields) : null),
    isBlank: (fields) => !fields.name.trim(),
    verify: isGuild ? verifyGuildRow : (fields) => verifyEntity(toEntity(fields)),
    growsOnVerify: !isGuild,
  });

  const guild = isGuild ? entityRows.addedRows[0] : undefined;

  return {
    ...entityRows,
    trackedViewId: (guild && trackedViewIds[entityKey(guild)]) ?? null,
    trackGuild,
  };
};
