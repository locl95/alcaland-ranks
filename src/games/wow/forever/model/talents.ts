import { WowTalentTree } from '@/games/wow/forever/api/forever-types.ts';
import { talentBuild } from '@/games/wow/model/talent-build.ts';
import talentTrees from './talent-trees.json';

const CLASSES: Record<string, number[][]> = talentTrees.classes;

/**
 * Wowhead's talent calculator, embeddable, opened on the character's build. Null when the
 * build can't be written: a class or a talent Wowhead's trees (talent-trees.json) don't have.
 * Wowhead stamps the build with the trees' version.
 */
export const wowheadTalentCalc = (
  characterClass: string,
  trees: WowTalentTree[],
): string | null => {
  const classTrees = CLASSES[characterClass];
  if (!classTrees) return null;

  const ranks = new Map(
    trees.flatMap((tree) => tree.talents).map((talent) => [talent.spellId, talent.rank]),
  );
  const build = talentBuild(classTrees, ranks);
  if (build === null) return null;

  return `https://www.wowhead.com/forever/talent-calc/embed/${characterClass.toLowerCase()}/${talentTrees.hashVersion}${build}`;
};
