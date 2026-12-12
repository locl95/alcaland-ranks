import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { DungeonGrid } from './dungeon-grid.tsx';
import { MythicPlusBestRun, WowProfile, Season } from '@/games/wow/retail/api/wow-types.ts';

vi.mock('./character-run.tsx', () => ({
  CharacterRun: ({ character, isHighest }: { character: WowProfile; isHighest: boolean }) => (
    <div data-testid={`run-${character.id}`}>{`${character.name}${isHighest ? ' *' : ''}`}</div>
  ),
}));

const DUNGEON = 'ARAK';

const season = {
  dungeons: [{ name: 'Ara-Kara', shortName: DUNGEON, dungeonId: 1, icon: 'i.png' }],
} as Season;

const makeBestRun = (score: number, clearTimeMs: number): MythicPlusBestRun =>
  ({ run: { shortName: DUNGEON, score, clearTimeMs: clearTimeMs } }) as MythicPlusBestRun;

const makeProfile = (id: number, name: string, bestRun?: MythicPlusBestRun): WowProfile =>
  ({ id, name, mythicPlusBestRuns: bestRun ? [bestRun] : [] }) as WowProfile;

const rowText = () => screen.getAllByTestId(/^run-/).map((row) => row.textContent);

const gridOf = (profiles: WowProfile[], pickedClasses: string[] = []) => (
  <DungeonGrid
    profiles={profiles}
    cachedProfiles={[]}
    season={season}
    pickedClasses={pickedClasses}
  />
);

const renderGrid = (profiles: WowProfile[], pickedClasses?: string[]) =>
  render(gridOf(profiles, pickedClasses));

describe('DungeonGrid', () => {
  it('sorts each dungeon by its own score, then by clear time', () => {
    const slow = makeProfile(1, 'Slow', makeBestRun(200, 2000));
    const fast = makeProfile(2, 'Fast', makeBestRun(200, 1000));
    const best = makeProfile(3, 'Best', makeBestRun(300, 3000));

    renderGrid([slow, fast, best]);

    expect(rowText()).toEqual(['Best *', 'Fast', 'Slow']);
  });

  it('keeps a dungeon leader on the card, however low they sit in the overall ladder', () => {
    const profiles = Array.from({ length: 15 }, (_, i) =>
      makeProfile(i + 1, `Char${i + 1}`, makeBestRun(100 + i, 1000)),
    );

    renderGrid(profiles);

    expect(screen.getAllByTestId(/^run-/)).toHaveLength(10);
    expect(rowText()[0]).toBe('Char15 *');
  });

  it('lists only the picked classes, without crowning their best run as the dungeon best', () => {
    const mage = { ...makeProfile(1, 'Jaina', makeBestRun(200, 1000)), class: 'Mage' };
    const slowMage = { ...makeProfile(2, 'Khadgar', makeBestRun(100, 1000)), class: 'Mage' };
    const paladin = { ...makeProfile(3, 'Uther', makeBestRun(300, 1000)), class: 'Paladin' };

    const { rerender } = renderGrid([mage, slowMage, paladin], ['Mage']);
    expect(rowText()).toEqual(['Jaina', 'Khadgar']);

    rerender(gridOf([mage, slowMage, paladin], ['Paladin']));
    expect(rowText()).toEqual(['Uther *']);

    rerender(gridOf([mage, slowMage, paladin], ['Mage', 'Paladin']));
    expect(rowText()).toEqual(['Uther *', 'Jaina', 'Khadgar']);
  });

  it('goes back to the first page when the class changes', async () => {
    const mages = Array.from({ length: 15 }, (_, i) => ({
      ...makeProfile(i + 1, `Mage${i + 1}`, makeBestRun(300 - i, 1000)),
      class: 'Mage',
    }));
    const { rerender } = renderGrid(mages);
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(rowText()[0]).toBe('Mage11');

    rerender(gridOf(mages, ['Mage']));
    expect(rowText()[0]).toBe('Mage1 *');
  });
});
