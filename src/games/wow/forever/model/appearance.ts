import { WowAppearance } from '@/games/wow/forever/api/forever-types.ts';

const UNSEEN_SLOTS = new Set(['NECK', 'FINGER_1', 'FINGER_2', 'TRINKET_1', 'TRINKET_2', 'RANGED']);
const WEAPON_VIEWER_SLOTS = new Map([
  ['MAIN_HAND', 21],
  ['OFF_HAND', 22],
]);

/** Wowhead's viewer wants [slot, displayId] pairs; its weapon slots are not inventory types. */
export const viewerItems = (appearance: WowAppearance): [number, number][] =>
  appearance.items
    .filter((item) => !UNSEEN_SLOTS.has(item.slot))
    .map((item) => [WEAPON_VIEWER_SLOTS.get(item.slot) ?? item.inventoryType, item.displayId]);

/** Wowhead numbers its character models male then female for each race. */
export const viewerModelId = (raceId: number, gender: string): number =>
  raceId * 2 - 1 + (gender === 'Female' ? 1 : 0);
