import { checkEntity } from '@/features/views/api/entityApi.ts';
import { VerifyResult } from '@/features/views/api/view-types.ts';
import { RiotId, riotIdKey } from '@/games/lol/model/riot-id.ts';

export const verifyRiotId = (riotId: RiotId): Promise<VerifyResult> =>
  checkEntity<RiotId>(
    'LOL',
    { type: 'lol', ...riotId },
    (answered) => riotIdKey(answered) === riotIdKey(riotId),
  );
