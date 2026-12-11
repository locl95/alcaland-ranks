import { serviceRequest } from '@/shared/api/httpClient.ts';
import { ClassicMode, GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';
import { CharacterRef, characterKey } from '@/games/wow/classic/model/character.ts';

interface CharactersExistResponse {
  exist: CharacterRef[];
  nonExisting: CharacterRef[];
  unchecked: CharacterRef[];
}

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

export async function verifyCharacter(
  character: CharacterRef,
  mode: ClassicMode,
): Promise<VerifyResult> {
  const key = characterKey(character);
  try {
    const { nonExisting, unchecked } = await serviceRequest<CharactersExistResponse>(
      'POST',
      '/entities/exists',
      { entities: [toEntityRequest(character, mode)], game: 'WOW_CLASSIC' },
    );
    if (nonExisting.some((n) => characterKey(n) === key)) return 'invalid';
    if (unchecked.some((u) => characterKey(u) === key)) return 'unverified';
    return 'valid';
  } catch {
    return 'unverified';
  }
}

interface GuildExistsResponse {
  guild: { name: string; realm: string; region: string; blizzardId: number } | null;
  viewId: string | null;
}

/** A guild is named as a character is: name + realm, within a region. */
export async function verifyGuild(
  { name, realm, region }: CharacterRef,
  mode: ClassicMode,
): Promise<GuildVerifyResult> {
  try {
    const { guild, viewId } = await serviceRequest<GuildExistsResponse>(
      'POST',
      '/entities/exists/guild',
      { game: 'WOW_CLASSIC', name: name.trim(), region, realm, mode },
    );
    return { result: guild ? 'valid' : 'invalid', viewId };
  } catch {
    return { result: 'unverified', viewId: null };
  }
}
