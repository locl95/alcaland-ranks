export interface WowheadItemDisplay {
  displayId: number;
  /** Wowhead's inventory slot id. */
  inventoryType: number;
}

/** What an item looks like and where it is worn, read from Wowhead's item XML. */
export function parseWowheadItem(xml: string): WowheadItemDisplay | null {
  const displayId = /<icon displayId="(\d+)"/.exec(xml)?.[1];
  const inventoryType = /<inventorySlot id="(\d+)"/.exec(xml)?.[1];
  return displayId && inventoryType
    ? { displayId: Number(displayId), inventoryType: Number(inventoryType) }
    : null;
}

/** The game, as Wowhead names it in its paths. */
export type WowheadEnv = 'classic' | 'forever';
