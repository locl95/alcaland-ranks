import { describe, it, expect } from 'vitest';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { buildLadder, sortLadder, toggleSort } from './ladder.ts';

const character = (id: number, name: string, overrides: Partial<ClassicCharacter>) =>
  ({
    id,
    name,
    level: 1,
    experience: 0,
    equippedItemLevel: 10,
    characterClass: 'Warrior',
    lastLogin: '2026-11-05T20:00:00Z',
    ...overrides,
  }) as ClassicCharacter;

describe('buildLadder', () => {
  it('ranks by level, then by experience', () => {
    const ladder = buildLadder(
      [
        character(1, 'Low', { level: 10, experience: 900 }),
        character(2, 'LessXp', { level: 20, experience: 100 }),
        character(3, 'MoreXp', { level: 20, experience: 500 }),
      ],
      [],
    );

    expect(ladder.map((e) => e.character.name)).toEqual(['MoreXp', 'LessXp', 'Low']);
  });

  it('counts places and levels gained since the last snapshot', () => {
    const [riser, faller] = buildLadder(
      [character(1, 'Riser', { level: 20 }), character(2, 'Faller', { level: 15 })],
      [character(1, 'Riser', { level: 12 }), character(2, 'Faller', { level: 14 })],
    );

    expect(riser).toMatchObject({ standingChange: 1, levelGain: 8 });
    expect(faller).toMatchObject({ standingChange: -1, levelGain: 1 });
  });

  it('does not take a new character for the dead one whose name it took', () => {
    const [reborn] = buildLadder(
      [character(2, 'Yolo', { level: 5 })],
      [character(1, 'Yolo', { level: 42 })],
    );

    expect(reborn.standingChange).toBeNull();
    expect(reborn.levelGain).toBe(0);
  });
});

describe('sortLadder', () => {
  // In ladder order: Top, Mid, Low.
  const rows = buildLadder(
    [
      character(1, 'Top', {
        level: 30,
        characterClass: 'Warrior',
        lastLogin: '2026-11-01T20:00:00Z',
      }),
      character(2, 'Mid', { level: 20, characterClass: 'Mage', lastLogin: '2026-11-03T20:00:00Z' }),
      character(3, 'Low', { level: 10, characterClass: 'Mage', lastLogin: '2026-11-02T20:00:00Z' }),
    ],
    [],
  ).map((entry, index) => ({ entry, position: index + 1 }));
  const names = (sorted: typeof rows) => sorted.map(({ entry }) => entry.character.name);

  it('keeps the ladder order by level, or reverses it', () => {
    expect(names(sortLadder(rows, { key: 'level', direction: 'desc' }))).toEqual([
      'Top',
      'Mid',
      'Low',
    ]);
    expect(names(sortLadder(rows, { key: 'level', direction: 'asc' }))).toEqual([
      'Low',
      'Mid',
      'Top',
    ]);
  });

  it('sorts by class, the ladder breaking ties', () => {
    expect(names(sortLadder(rows, { key: 'class', direction: 'asc' }))).toEqual([
      'Mid',
      'Low',
      'Top',
    ]);
  });

  it('sorts by last login, the most recent first', () => {
    expect(names(sortLadder(rows, { key: 'lastLogin', direction: 'desc' }))).toEqual([
      'Mid',
      'Low',
      'Top',
    ]);
  });
});

describe('toggleSort', () => {
  it('starts classes from A to Z and the rest highest first, then flips', () => {
    const byClass = toggleSort({ key: 'level', direction: 'desc' }, 'class');
    expect(byClass).toEqual({ key: 'class', direction: 'asc' });
    expect(toggleSort(byClass, 'class')).toEqual({ key: 'class', direction: 'desc' });
    expect(toggleSort(byClass, 'lastLogin')).toEqual({ key: 'lastLogin', direction: 'desc' });
  });
});
