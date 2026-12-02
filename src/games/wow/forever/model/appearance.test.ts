import { describe, it, expect } from 'vitest';
import { viewerItems, viewerModelId } from './appearance.ts';

describe('viewerItems', () => {
  it('puts armour in its inventory type and weapons in the viewer hand slots', () => {
    const items = viewerItems({
      raceId: 5,
      customizations: [],
      items: [
        { slot: 'SHOULDER', displayId: 4593, inventoryType: 3 },
        { slot: 'CHEST', displayId: 12000, inventoryType: 20 },
        { slot: 'MAIN_HAND', displayId: 28586, inventoryType: 13 },
        { slot: 'OFF_HAND', displayId: 18000, inventoryType: 14 },
      ],
    });

    expect(items).toEqual([
      [3, 4593],
      [20, 12000],
      [21, 28586],
      [22, 18000],
    ]);
  });

  it('leaves out what the model does not wear', () => {
    const unseen = ['NECK', 'FINGER_1', 'FINGER_2', 'TRINKET_1', 'TRINKET_2', 'RANGED'].map(
      (slot) => ({ slot, displayId: 1, inventoryType: 2 }),
    );

    expect(viewerItems({ raceId: 1, customizations: [], items: unseen })).toEqual([]);
  });
});

describe('viewerModelId', () => {
  it('counts a male then a female model for each race', () => {
    expect(viewerModelId(5, 'Male')).toBe(9);
    expect(viewerModelId(5, 'Female')).toBe(10);
    expect(viewerModelId(1, 'Male')).toBe(1);
  });
});
