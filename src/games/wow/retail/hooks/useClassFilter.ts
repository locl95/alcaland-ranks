import { useMemo, useState } from 'react';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';

/** The class the whole ladder is filtered by, the character list and the dungeons alike. */
export function useClassFilter(characters: WowProfile[]) {
  const [pickedClass, pickClass] = useState('');
  // The options come from the ladder itself; a character still syncing has no class yet.
  const classes = useMemo(
    () =>
      [...new Set(characters.filter((c) => c.score !== null).map((c) => c.class))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [characters],
  );
  // A pick the ladder no longer has (its last character was removed) stops filtering.
  const characterClass = classes.includes(pickedClass) ? pickedClass : '';

  return { classes, characterClass, pickClass };
}
