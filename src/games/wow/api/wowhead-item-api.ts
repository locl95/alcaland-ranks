import { WowheadEnv, WowheadItemDisplay } from '@/games/wow/wowhead-item.ts';

const cacheKey = (env: WowheadEnv, itemId: number) => `wowhead-item:${env}:${itemId}`;

// Storage can be unavailable (private mode, blocked site data): the lookup still works without it.
function readCached(env: WowheadEnv, itemId: number): WowheadItemDisplay | null {
  try {
    const cached = localStorage.getItem(cacheKey(env, itemId));
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

function remember(env: WowheadEnv, itemId: number, display: WowheadItemDisplay) {
  try {
    localStorage.setItem(cacheKey(env, itemId), JSON.stringify(display));
  } catch {
    // Looked up again next time.
  }
}

async function fetchItemDisplay(env: WowheadEnv, itemId: number): Promise<WowheadItemDisplay> {
  const response = await fetch(`/wowhead-item/${env}/${itemId}`);
  if (response.ok) {
    const display: WowheadItemDisplay = await response.json();
    remember(env, itemId, display);
    return display;
  }
  throw new Error(`Wowhead item ${itemId}: ${response.status}`);
}

/** How each item looks, by item id; items that could not be looked up are missing. */
export async function itemDisplays(
  env: WowheadEnv,
  itemIds: number[],
): Promise<Map<number, WowheadItemDisplay>> {
  const lookups = await Promise.allSettled(
    itemIds.map(
      async (itemId) =>
        [itemId, readCached(env, itemId) ?? (await fetchItemDisplay(env, itemId))] as const,
    ),
  );
  return new Map(
    lookups.flatMap((lookup) => (lookup.status === 'fulfilled' ? [lookup.value] : [])),
  );
}
