import { ClassicSpecialization } from '@/games/wow/classic/api/classic-types.ts';
import { talentBuild } from '@/games/wow/model/talent-build.ts';
import talentTrees from './talent-trees.json';

const CLASSES: Record<string, number[][]> = talentTrees.classes;

/**
 * Wowhead's talent calculator, embeddable, opened on the character's build. Null when the
 * build can't be written: a class or a talent Wowhead's trees (talent-trees.json) don't have.
 */
export const wowheadTalentCalc = (
  characterClass: string,
  specializations: ClassicSpecialization[],
): string | null => {
  const classTrees = CLASSES[characterClass];
  if (!classTrees) return null;

  const ranks = new Map(
    specializations.flatMap((spec) => spec.talents).map((talent) => [talent.id, talent.rank]),
  );
  const build = talentBuild(classTrees, ranks);
  if (build === null) return null;

  return `https://www.wowhead.com/classic/en/talent-calc/embed/${characterClass.toLowerCase()}/${build}`;
};
