import { serviceRequest } from '@/shared/api/httpClient.ts';
import { GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';

export interface EntityRef {
  name: string;
  region: string;
  realm: string;
}

export interface EntitiesExistResponse {
  exist: EntityRef[];
  nonExisting: EntityRef[];
  unchecked: EntityRef[];
}

export async function checkEntitiesExist(entities: EntityRef[]): Promise<EntitiesExistResponse> {
  return serviceRequest<EntitiesExistResponse>('POST', '/entities/exists', {
    entities: entities.map(({ name, region, realm }) => ({
      type: 'wow',
      name,
      region,
      realm,
    })),
    game: 'WOW',
  });
}

export interface GuildExistsResponse {
  guild: { name: string; realm: string; region: string; blizzardId: number } | null;
  viewId: string | null;
}

export const entityKey = ({ name, realm, region }: EntityRef): string =>
  `${name.trim().toLowerCase()}|${realm}|${region}`;

export async function verifyEntity(entity: EntityRef): Promise<VerifyResult> {
  const key = entityKey(entity);
  try {
    const { nonExisting, unchecked } = await checkEntitiesExist([entity]);
    if (nonExisting.some((n) => entityKey(n) === key)) return 'invalid';
    if (unchecked.some((u) => entityKey(u) === key)) return 'unverified';
    return 'valid';
  } catch {
    return 'unverified';
  }
}

export async function verifyGuild({ name, region, realm }: EntityRef): Promise<GuildVerifyResult> {
  try {
    const { guild, viewId } = await serviceRequest<GuildExistsResponse>(
      'POST',
      '/entities/exists/guild',
      {
        name: name.trim(),
        region,
        realm,
      },
    );
    return { result: guild ? 'valid' : 'invalid', viewId };
  } catch {
    return { result: 'unverified', viewId: null };
  }
}
