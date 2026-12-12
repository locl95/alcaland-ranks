import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { ClassicMode, GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';
import { CharacterRef, characterKey } from '@/games/wow/classic/model/character.ts';

export const toEntityRequest = (
  { name, realm, region, alias, blizzardId }: CharacterRef,
  mode: ClassicMode,
) => ({
  type: 'wow',
  name: name.trim(),
  realm,
  region,
  mode,
  alias,
  blizzardId,
});

export const verifyCharacter = (
  character: CharacterRef,
  mode: ClassicMode,
): Promise<VerifyResult> =>
  checkEntity<CharacterRef>(
    'WOW_CLASSIC',
    toEntityRequest(character, mode),
    (answered) => characterKey(answered) === characterKey(character),
  );

/** A guild is named as a character is: name + realm, within a region. */
export const verifyGuild = (
  { name, realm, region }: CharacterRef,
  mode: ClassicMode,
): Promise<GuildVerifyResult> =>
  checkGuild({ game: 'WOW_CLASSIC', name: name.trim(), region, realm, mode });
