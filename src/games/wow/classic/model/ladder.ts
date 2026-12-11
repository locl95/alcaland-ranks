import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { ColumnSort, nextSort } from '@/games/wow/column-sort.ts';
import { buildLevelLadder, LevelLadderEntry, PlacedEntry } from '@/games/wow/model/level-ladder.ts';

export type LadderEntry = LevelLadderEntry<ClassicCharacter>;

export type LadderSort = ColumnSort<'level' | 'class' | 'lastLogin'>;

/** The ladder's own order: level, highest first. */
export const DEFAULT_SORT: LadderSort = { key: 'level', direction: 'desc' };

/** Classes are read from A to Z first; the rest, highest first. */
export const toggleSort = (sort: LadderSort, key: LadderSort['key']): LadderSort =>
  key === 'class' && sort.key !== 'class' ? { key, direction: 'asc' } : nextSort(sort, key);

/** How two rows compare on a column, lowest first. */
const COMPARE: Record<
  LadderSort['key'],
  (a: PlacedEntry<LadderEntry>, b: PlacedEntry<LadderEntry>) => number
> = {
  level: (a, b) => b.position - a.position,
  class: (a, b) => a.entry.character.characterClass.localeCompare(b.entry.character.characterClass),
  lastLogin: (a, b) =>
    Date.parse(a.entry.character.lastLogin) - Date.parse(b.entry.character.lastLogin),
};

/** Sorting by level is the ladder order (or its reverse); on the others, the ladder breaks ties. */
export function sortLadder(
  rows: PlacedEntry<LadderEntry>[],
  { key, direction }: LadderSort,
): PlacedEntry<LadderEntry>[] {
  const sign = direction === 'asc' ? 1 : -1;
  return [...rows].sort((a, b) => sign * COMPARE[key](a, b) || a.position - b.position);
}

/** Followed by id: a Hardcore name can be taken again once its character is dead. */
export const buildLadder = (
  characters: ClassicCharacter[],
  cachedCharacters: ClassicCharacter[],
): LadderEntry[] => buildLevelLadder(characters, cachedCharacters, (character) => character.id);
