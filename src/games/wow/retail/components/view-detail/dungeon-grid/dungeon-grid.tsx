import './dungeon-grid.css';
import { memo, useMemo } from 'react';
import { MythicPlusRun, WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';
import { CharacterDungeonScore, DungeonCard } from './dungeon-card.tsx';

interface DungeonGridProps {
  profiles: WowProfile[];
  cachedProfiles: WowProfile[];
  season: Season;
  /** Only this class is listed; '' for all of them. */
  characterClass: string;
}

function getCharacterScoresForDungeon(
  profiles: WowProfile[],
  dungeonId: string,
): CharacterDungeonScore[] {
  return profiles
    .map((character) => ({
      character,
      bestRun: character.mythicPlusBestRuns.find((br) => br.run.shortName === dungeonId),
    }))
    .sort((a, b) => {
      const scoreDiff = (b.bestRun?.run.score ?? 0) - (a.bestRun?.run.score ?? 0);
      if (scoreDiff !== 0) return scoreDiff;
      return (a.bestRun?.run.clearTimeMs ?? Infinity) - (b.bestRun?.run.clearTimeMs ?? Infinity);
    });
}

function getWinningRun(scores: CharacterDungeonScore[]): MythicPlusRun | undefined {
  return scores.find((s) => s.bestRun)?.bestRun?.run;
}

export const DungeonGrid = memo(function DungeonGrid({
  profiles,
  cachedProfiles,
  season,
  characterClass,
}: Readonly<DungeonGridProps>) {
  const dungeonData = useMemo(
    () =>
      season.dungeons.map((dungeon) => {
        const characterScores = getCharacterScoresForDungeon(profiles, dungeon.shortName);
        return {
          dungeon,
          characterScores: characterScores.filter(
            ({ character }) => !characterClass || character.class === characterClass,
          ),
          // The best of the whole ladder, so a filtered dungeon doesn't crown the best of a class.
          winningRun: getWinningRun(characterScores),
        };
      }),
    [profiles, season.dungeons, characterClass],
  );

  return (
    <div className="dungeon-grid">
      {dungeonData.map(({ dungeon, characterScores, winningRun }) => (
        <DungeonCard
          // A new class starts from its first page.
          key={`${dungeon.dungeonId}-${characterClass}`}
          dungeon={dungeon}
          characterScores={characterScores}
          winningRun={winningRun}
          cachedProfiles={cachedProfiles}
        />
      ))}
    </div>
  );
});
