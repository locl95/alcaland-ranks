import { useMemo, useState } from 'react';

/** What is picked of a filter whose options come from the ladder. */
export function usePicks(options: string[]) {
  const [allPicked, setPicked] = useState<string[]>([]);
  // A pick the ladder no longer has (its last character was removed) stops filtering.
  const picked = useMemo(
    () => allPicked.filter((option) => options.includes(option)),
    [allPicked, options],
  );

  return [picked, setPicked] as const;
}
