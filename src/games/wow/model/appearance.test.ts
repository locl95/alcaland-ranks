import { describe, it, expect } from 'vitest';
import { viewerItems, viewerModelId, wornItems } from './appearance.ts';

describe('viewerItems', () => {
  it('puts armour in its inventory type and weapons in the viewer hand slots', () => {
    const items = viewerItems(
      [
        { itemId: 7352, slot: 'SHOULDER' },
        { itemId: 2105, slot: 'CHEST' },
        { itemId: 16886, slot: 'MAIN_HAND' },
        { itemId: 7682, slot: 'OFF_HAND' },
      ],
      new Map([
        [7352, { displayId: 4593, inventoryType: 3 }],
        [2105, { displayId: 10005, inventoryType: 4 }],
        [16886, { displayId: 28586, inventoryType: 13 }],
        [7682, { displayId: 737821, inventoryType: 13 }],
      ]),
    );

    expect(items).toEqual([
      [3, 4593],
      [4, 10005],
      [21, 28586],
      [22, 737821],
    ]);
  });

  it('leaves out items whose display could not be found', () => {
    const items = viewerItems(
      [
        { itemId: 7352, slot: 'SHOULDER' },
        { itemId: 2105, slot: 'CHEST' },
      ],
      new Map([[7352, { displayId: 4593, inventoryType: 3 }]]),
    );

    expect(items).toEqual([[3, 4593]]);
  });

  it('leaves out items without display, which would hide the whole body', () => {
    const items = viewerItems(
      [
        { itemId: 1, slot: 'HEAD' },
        { itemId: 7352, slot: 'SHOULDER' },
      ],
      new Map([
        [1, { displayId: 0, inventoryType: 1 }],
        [7352, { displayId: 4593, inventoryType: 3 }],
      ]),
    );

    expect(items).toEqual([[3, 4593]]);
  });
});

describe('wornItems', () => {
  it('leaves out what the model does not wear', () => {
    const unseen = ['NECK', 'FINGER_1', 'FINGER_2', 'TRINKET_1', 'TRINKET_2', 'RANGED'].map(
      (slot, index) => ({ itemId: index, slot }),
    );

    expect(wornItems([...unseen, { itemId: 7352, slot: 'SHOULDER' }])).toEqual([
      { itemId: 7352, slot: 'SHOULDER' },
    ]);
  });
});

describe('viewerModelId', () => {
  it('counts a male then a female model for each race', () => {
    expect(viewerModelId(5, 'Male')).toBe(9);
    expect(viewerModelId(5, 'Female')).toBe(10);
    expect(viewerModelId(1, 'Male')).toBe(1);
  });
});
