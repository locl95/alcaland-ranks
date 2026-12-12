/** Several options of a filter can be picked at once. Picks add up; none picked lets all through. */
export const passesPicks = <T>(picked: T[], value: T | null | undefined): boolean =>
  picked.length === 0 || picked.some((option) => option === value);

export const togglePick = <T>(picked: T[], option: T): T[] =>
  picked.includes(option) ? picked.filter((other) => other !== option) : [...picked, option];
