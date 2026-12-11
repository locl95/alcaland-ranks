import { serviceRequest } from '@/shared/api/httpClient.ts';
import { ClassicMode, VerifyResult } from '@/features/views/api/view-types.ts';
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
