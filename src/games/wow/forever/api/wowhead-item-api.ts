import { WowheadItemDisplay } from '@/games/wow/wowhead-item.ts';

const cacheKey = (itemId: number) => `wowhead-item:forever:${itemId}`;

// Storage can be unavailable (private mode, blocked site data): the lookup still works without it.
function readCached(itemId: number): WowheadItemDisplay | null {
  try {
    const cached = localStorage.getItem(cacheKey(itemId));
    return cached ? JSON.parse(cached) : null;
  } catch {
    return null;
  }
}

function remember(itemId: number, display: WowheadItemDisplay) {
  try {
    localStorage.setItem(cacheKey(itemId), JSON.stringify(display));
  } catch {
    // Looked up again next time.
  }
}

async function fetchItemDisplay(itemId: number): Promise<WowheadItemDisplay> {
  const response = await fetch(`/wowhead-item/forever/${itemId}`);
  if (response.ok) {
    const display: WowheadItemDisplay = await response.json();
    remember(itemId, display);
    return display;
  }
  throw new Error(`Wowhead item ${itemId}: ${response.status}`);
}

/** How each item looks, by item id; items that could not be looked up are missing. */
export async function itemDisplays(itemIds: number[]): Promise<Map<number, WowheadItemDisplay>> {
  const lookups = await Promise.allSettled(
    itemIds.map(
      async (itemId) => [itemId, readCached(itemId) ?? (await fetchItemDisplay(itemId))] as const,
    ),
  );
  return new Map(
    lookups.flatMap((lookup) => (lookup.status === 'fulfilled' ? [lookup.value] : [])),
  );
}
