import { serviceRequest } from '@/shared/api/httpClient.ts';
import { Game, GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';

interface EntitiesExistResponse<E> {
  nonExisting: E[];
  unchecked: E[];
}

/**
 * Whether an entity exists in its game. `isSame` finds it in the answer, which names entities
 * the backend's way. When it can't be checked it is "unverified", never an error.
 */
export async function checkEntity<E>(
  game: Game,
  entity: object,
  isSame: (answered: E) => boolean,
): Promise<VerifyResult> {
  try {
    const { nonExisting, unchecked } = await serviceRequest<EntitiesExistResponse<E>>(
      'POST',
      '/entities/exists',
      { entities: [entity], game },
    );
    if (nonExisting.some(isSame)) return 'invalid';
    if (unchecked.some(isSame)) return 'unverified';
    return 'valid';
  } catch {
    return 'unverified';
  }
}

/** Whether a guild exists, and the ladder that already follows it. `guild` is the request as is. */
export async function checkGuild(guild: Record<string, string>): Promise<GuildVerifyResult> {
  try {
    const { guild: found, viewId } = await serviceRequest<{
      guild: object | null;
      viewId: string | null;
    }>('POST', '/entities/exists/guild', guild);
    return { result: found ? 'valid' : 'invalid', viewId };
  } catch {
    return { result: 'unverified', viewId: null };
  }
}
