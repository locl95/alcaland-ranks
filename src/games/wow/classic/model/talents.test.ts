import { describe, it, expect } from 'vitest';
import { ClassicSpecialization } from '@/games/wow/classic/api/classic-types.ts';
import { wowheadTalentCalc } from './talents.ts';

const spec = (name: string, talents: [id: number, rank: number][]): ClassicSpecialization => ({
  name,
  points: talents.reduce((sum, [, rank]) => sum + rank, 0),
  talents: talents.map(([id, rank]) => ({ id, rank })),
});

describe('wowheadTalentCalc', () => {
  it("writes each tree's ranks in Wowhead's order, without trailing zeros", () => {
    const arms = spec('Arms', [
      [127, 3],
      [130, 2],
      [641, 5],
      [121, 3],
      [137, 1],
      [131, 1],
      [662, 2],
    ]);
    const fury = spec('Fury', [
      [157, 5],
      [159, 5],
      [154, 5],
      [1581, 5],
      [155, 5],
      [165, 1],
      [156, 5],
      [167, 1],
      [1542, 2],
    ]);

    expect(wowheadTalentCalc('Warrior', [arms, fury])).toBe(
      'https://www.wowhead.com/classic/en/talent-calc/embed/warrior/02305011302-05050005525010051',
    );
  });

  it('leaves the first trees empty when only the last has points', () => {
    const frost = spec('Frost', [
      [1649, 3],
      [70, 2],
      [65, 3],
      [62, 2],
      [63, 3],
      [69, 1],
      [61, 1],
      [741, 2],
    ]);

    expect(wowheadTalentCalc('Mage', [frost])).toBe(
      'https://www.wowhead.com/classic/en/talent-calc/embed/mage/--20300231132',
    );
  });

  it("is null for a talent that isn't in the class's trees", () => {
    expect(wowheadTalentCalc('Mage', [spec('Frost', [[127, 3]])])).toBeNull();
  });
});
