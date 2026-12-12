import { describe, it, expect } from 'vitest';
import { WowStats } from '@/games/wow/api/character-types.ts';
import { Comparable, compareStats } from './compare.ts';

const withStats = (stats: Partial<WowStats>): Comparable => ({
  items: [],
  stats: {
    health: 1000,
    resource: { type: 'Mana', value: 500 },
    strength: 10,
    agility: 10,
    intellect: 10,
    stamina: 10,
    spirit: 10,
    attackPower: 10,
    mainHandStats: { minDamage: 1, maxDamage: 2, speed: 2, dps: 10 },
    offHandStats: { minDamage: 1, maxDamage: 1, speed: 2, dps: 3 },
    meleeCrit: 5,
    rangedCrit: 5,
    spellPower: 0,
    spellPenetration: 0,
    spellCrit: 5,
    manaRegen: 0,
    manaRegenCombat: 0,
    armor: 100,
    dodge: 5,
    parry: 5,
    block: 5,
    defense: 100,
    resistances: { fire: 0, shadow: 0, nature: 0, arcane: 0, frost: 0 },
    ...stats,
  },
});

const stat = (first: Comparable, second: Comparable, label: string) =>
  compareStats(first, second)
    .flat()
    .find((s) => s.label === label);

describe('compareStats', () => {
  it('says who has more of each, and nobody on a tie', () => {
    const first = withStats({ strength: 90, agility: 10, dodge: 4.5 });
    const second = withStats({ strength: 100, agility: 10, dodge: 4.25 });

    expect(stat(first, second, 'Strength')).toEqual({
      label: 'Strength',
      values: ['90', '100'],
      winner: 1,
    });
    expect(stat(first, second, 'Agility')?.winner).toBeNull();
    expect(stat(first, second, 'Dodge')).toMatchObject({ values: ['4.50%', '4.25%'], winner: 0 });
  });

  it('names both resources when they are not the same', () => {
    const warrior = withStats({ resource: { type: 'Rage', value: 100 } });

    expect(stat(warrior, withStats({}), 'Rage / Mana')?.values).toEqual(['100', '500']);
  });

  it('does not count an unarmed off hand as a weapon', () => {
    expect(stat(withStats({}), withStats({}), 'Off Hand DPS')?.values).toEqual(['0.00', '0.00']);
  });

  it('compares the resistances when one character came without some', () => {
    const without = withStats({ resistances: { fire: 1, shadow: 5, nature: 0, arcane: 0 } });
    const full = withStats({
      resistances: { fire: 0, shadow: 4, nature: 0, arcane: 0, frost: 7, holy: 0 },
    });

    expect(stat(full, without, 'Frost Resistance')).toMatchObject({
      values: ['7', '0'],
      winner: 0,
    });
    expect(stat(without, full, 'Shadow Resistance')).toMatchObject({ values: ['5', '4'] });
  });
});
