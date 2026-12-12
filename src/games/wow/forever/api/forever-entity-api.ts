import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';
import { CharacterRef, characterKey } from '@/games/wow/forever/model/character.ts';

export const toEntityRequest = ({ name, surname, region, alias }: CharacterRef) => ({
  type: 'wow_forever',
  name: name.trim(),
  surname: surname.trim(),
  region,
  alias,
});

export const verifyCharacter = (character: CharacterRef): Promise<VerifyResult> =>
  checkEntity<CharacterRef>(
    'WOW_FOREVER',
    toEntityRequest(character),
    (answered) => characterKey(answered) === characterKey(character),
  );

/** A guild is named by name + region alone: no surname, and the backend rejects a realm. */
export const toGuildRequest = ({ name, region }: Pick<CharacterRef, 'name' | 'region'>) => ({
  type: 'wow_forever',
  name: name.trim(),
  region,
});

export const verifyGuild = ({ name, region }: CharacterRef): Promise<GuildVerifyResult> =>
  checkGuild({ game: 'WOW_FOREVER', name: name.trim(), region });
