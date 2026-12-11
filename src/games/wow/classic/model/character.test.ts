import { describe, it, expect } from 'vitest';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { characterKey, fromData } from './character.ts';

const DATA_ROW = {
  id: 987,
  name: 'Yolo',
  realm: "Nek'Rosh",
  region: 'eu',
  alias: 'Dax',
  level: 22,
} as ClassicCharacter;

describe('fromData', () => {
  it("keeps Blizzard's id, so a dead character is still found, and turns the realm into its slug", () => {
    expect(fromData(DATA_ROW)).toEqual({
      name: 'Yolo',
      realm: 'nekrosh',
      region: 'eu',
      alias: 'Dax',
      blizzardId: 987,
    });
  });
});

describe('characterKey', () => {
  it('is the same for a synced character and for one typed in the form', () => {
    expect(characterKey({ name: ' yolo', realm: 'nekrosh', region: 'eu' })).toBe(
      characterKey(fromData(DATA_ROW)),
    );
  });

  it('tells apart the same name on two realms', () => {
    expect(characterKey({ name: 'Yolo', realm: 'stitches', region: 'eu' })).not.toBe(
      characterKey(fromData(DATA_ROW)),
    );
  });
});
