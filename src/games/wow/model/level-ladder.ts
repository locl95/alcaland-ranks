/** What a ladder by level ranks its characters on. */
interface Leveled {
  level: number;
  experience: number;
  equippedItemLevel: number;
}

export interface LevelLadderEntry<C> {
  character: C;
  /** Places gained (positive) or lost since the last snapshot; null if it was not in it. */
  standingChange: number | null;
  /** Levels gained since the last snapshot. */
  levelGain: number;
  /**
   * Equipped item levels gained since the last snapshot. A drop counts as none: it is a swap
   * (a PvP set, a weapon off to train a skill), not lost gear.
   */
  ilvlGain: number;
}

/** A ladder entry with its real place in the ladder, kept when the rows are filtered or sorted. */
export interface PlacedEntry<E> {
  entry: E;
  position: number;
}

/** Highest level first; experience, then equipped item level, break ties. */
const byProgress = (a: Leveled, b: Leveled) =>
  b.level - a.level || b.experience - a.experience || b.equippedItemLevel - a.equippedItemLevel;

/** The ladder by level, and how each character moved since the last snapshot. */
export function buildLevelLadder<C extends Leveled>(
  characters: C[],
  cachedCharacters: C[],
  key: (character: C) => string | number,
): LevelLadderEntry<C>[] {
  const cached = [...cachedCharacters].sort(byProgress);
  const cachedIndex = new Map(cached.map((c, i) => [key(c), i]));

  return [...characters].sort(byProgress).map((character, index) => {
    const before = cachedIndex.get(key(character));
    return before === undefined
      ? { character, standingChange: null, levelGain: 0, ilvlGain: 0 }
      : {
          character,
          standingChange: before - index,
          levelGain: character.level - cached[before].level,
          ilvlGain: Math.max(0, character.equippedItemLevel - cached[before].equippedItemLevel),
        };
  });
}
