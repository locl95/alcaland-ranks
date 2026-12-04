import { WowAppearanceItem } from '@/games/wow/forever/api/forever-types.ts';
import { WowheadItemDisplay } from '@/games/wow/wowhead-item.ts';

const UNSEEN_SLOTS = new Set(['NECK', 'FINGER_1', 'FINGER_2', 'TRINKET_1', 'TRINKET_2', 'RANGED']);
const WEAPON_VIEWER_SLOTS = new Map([
  ['MAIN_HAND', 21],
  ['OFF_HAND', 22],
]);

/** The items the model shows. */
export const wornItems = (items: WowAppearanceItem[]): WowAppearanceItem[] =>
  items.filter((item) => !UNSEEN_SLOTS.has(item.slot));

/**
 * Wowhead's viewer wants [slot, displayId] pairs; its weapon slots are not inventory types.
 * An item without display (id 0) makes the viewer drop the whole body, so it is left out.
 */
export const viewerItems = (
  items: WowAppearanceItem[],
  displays: Map<number, WowheadItemDisplay>,
): [number, number][] =>
  wornItems(items).flatMap((item) => {
    const display = displays.get(item.itemId);
    return display && display.displayId > 0
      ? [[WEAPON_VIEWER_SLOTS.get(item.slot) ?? display.inventoryType, display.displayId]]
      : [];
  });

/** Wowhead numbers its character models male then female for each race. */
export const viewerModelId = (raceId: number, gender: string): number =>
  raceId * 2 - 1 + (gender === 'Female' ? 1 : 0);
