import { checkEntity, checkGuild } from '@/features/views/api/entityApi.ts';
import { GuildVerifyResult, VerifyResult } from '@/features/views/api/view-types.ts';

export interface EntityRef {
  name: string;
  region: string;
  realm: string;
}

export const entityKey = ({ name, realm, region }: EntityRef): string =>
  `${name.trim().toLowerCase()}|${realm}|${region}`;

export const verifyEntity = ({ name, region, realm }: EntityRef): Promise<VerifyResult> =>
  checkEntity<EntityRef>(
    'WOW',
    { type: 'wow', name, region, realm },
    (answered) => entityKey(answered) === entityKey({ name, region, realm }),
  );

export const verifyGuild = ({ name, region, realm }: EntityRef): Promise<GuildVerifyResult> =>
  checkGuild({ name: name.trim(), region, realm });
