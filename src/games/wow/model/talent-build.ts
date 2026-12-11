/**
 * A talent build as Wowhead writes it: a digit per talent, its rank, in Wowhead's order (the
 * class's trees, and each tree's talents by row then column). Null when the character has a
 * talent the trees don't.
 */
export function talentBuild(classTrees: number[][], ranks: Map<number, number>): string | null {
  const known = new Set(classTrees.flat());
  if ([...ranks.keys()].some((id) => !known.has(id))) return null;

  return classTrees
    .map((tree) =>
      tree
        .map((id) => ranks.get(id) ?? 0)
        .join('')
        .replace(/0+$/, ''),
    )
    .join('-')
    .replace(/-+$/, '');
}
