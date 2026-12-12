import { userRequest } from '@/shared/api/httpClient.ts';
import { Game, ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { View } from '@/features/views/model/view.ts';

interface NewLadder {
  name: string;
  /** As the game sends them. */
  entities: { type: string }[];
  game: Game;
  extraArguments?: ViewExtraArguments | null;
}

/** Creates a ladder, and returns it as the landing lists it until the backend has synced it. */
export async function createLadder({
  name,
  entities,
  game,
  extraArguments,
}: NewLadder): Promise<View> {
  const { id: operationId, resourceId } = await userRequest<{ id: string; resourceId: string }>(
    'POST',
    '/views',
    {
      name,
      entities,
      published: true,
      featured: false,
      game,
      ...(extraArguments && { extraArguments }),
    },
  );

  return {
    operationId,
    simpleView: {
      id: resourceId,
      name,
      owner: '',
      published: true,
      entitiesIds: entities.map((_, i) => i),
      game,
      featured: false,
      extraArguments,
    },
    status: 'pending',
  };
}
