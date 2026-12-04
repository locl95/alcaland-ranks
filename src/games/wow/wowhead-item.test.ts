import { describe, it, expect } from 'vitest';
import { parseWowheadItem } from './wowhead-item.ts';

describe('parseWowheadItem', () => {
  it('reads the display and the inventory slot', () => {
    const xml =
      '<wowhead><item id="7352"><name><![CDATA[Earthen Leather Shoulders]]></name>' +
      '<icon displayId="4593">inv_shoulder_06</icon><inventorySlot id="3">Shoulder</inventorySlot></item></wowhead>';

    expect(parseWowheadItem(xml)).toEqual({ displayId: 4593, inventoryType: 3 });
  });

  it('finds nothing for an item Wowhead does not know', () => {
    expect(parseWowheadItem('<wowhead><error>Item not found!</error></wowhead>')).toBeNull();
  });
});
