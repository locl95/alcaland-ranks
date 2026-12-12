import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import { ColumnSort } from '@/games/wow/column-sort.ts';
import { buildLevelLadder, LevelLadderEntry, PlacedEntry } from '@/games/wow/model/level-ladder.ts';
import { characterKey } from '@/games/wow/forever/model/character.ts';

export type LadderEntry = LevelLadderEntry<ForeverCharacter>;

export type LadderSort = ColumnSort<'level' | 'ilvl'>;

/** The ladder's own order: level, highest first. */
export const DEFAULT_SORT: LadderSort = { key: 'level', direction: 'desc' };

/** Sorting by level is the ladder order (or its reverse); by item level, the ladder breaks ties. */
export function sortLadder(
  rows: PlacedEntry<LadderEntry>[],
  { key, direction }: LadderSort,
): PlacedEntry<LadderEntry>[] {
  const sign = direction === 'desc' ? 1 : -1;
  const ilvl = (row: PlacedEntry<LadderEntry>) => row.entry.character.equippedItemLevel;
  return [...rows].sort((a, b) =>
    key === 'level'
      ? sign * (a.position - b.position)
      : sign * (ilvl(b) - ilvl(a)) || a.position - b.position,
  );
}

export const buildLadder = (
  characters: ForeverCharacter[],
  cachedCharacters: ForeverCharacter[],
): LadderEntry[] => buildLevelLadder(characters, cachedCharacters, characterKey);
