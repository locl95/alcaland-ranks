import { useMemo } from 'react';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { usePicks } from '@/games/wow/hooks/usePicks.ts';

/** The classes the whole ladder is filtered by, the character list and the dungeons alike. */
export function useClassFilter(characters: WowProfile[]) {
  // The options come from the ladder itself; a character still syncing has no class yet.
  const classes = useMemo(
    () =>
      [...new Set(characters.filter((c) => c.score !== null).map((c) => c.class))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [characters],
  );
  const [pickedClasses, setPickedClasses] = usePicks(classes);

  return { classes, pickedClasses, setPickedClasses };
}
