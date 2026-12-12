import { test, expect } from '@playwright/test';
import { seedAuth } from '../mocks/account';
import { makeSimpleView, mockOwnViews } from '../mocks/views';
import { mockStaticData } from '../mocks/wow';
import { mockLadderBackend } from '../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../mocks/wow-classic';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { VALID_VIEW_ID } from '../constants';

const wowLadders = Array.from({ length: 15 }, (_, i) =>
  makeSimpleView(`w${i + 1}`, `WoW Ladder ${i + 1}`),
);
const lolLadder = makeSimpleView('l1', 'Flex Squad', 'testuser', 'LOL');
const classicLadder = makeSimpleView('c1', 'One Life', 'testuser', 'WOW_CLASSIC');
const foreverLadder = makeSimpleView('f1', 'Fresh Start', 'testuser', 'WOW_FOREVER');

test.describe('Game switcher', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockStaticData(page);
    await mockOwnViews(page, wowLadders);
    await mockOwnViews(page, [lolLadder], 'lol');
    await mockOwnViews(page, [foreverLadder], 'wow_forever');
    await mockOwnViews(page, [classicLadder], 'wow_classic');
  });

  test('the game switcher takes you to your LoL ladders, starting from their first page', async ({
    page,
  }) => {
    const lolPagesRequested: string[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.pathname.endsWith('/views') && url.searchParams.get('game') === 'lol') {
        lolPagesRequested.push(url.searchParams.get('page')!);
      }
    });

    await page.goto('/wow');
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('11–15 of 15')).toBeVisible();

    await page.getByRole('link', { name: 'League of Legends' }).click();

    await expect(page).toHaveURL('/lol');
    await expect(page.getByText('Ranked ladder tracker')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Flex Squad' })).toBeVisible();
    await expect(page.getByText(/WoW Ladder/)).toHaveCount(0);
    expect(lolPagesRequested).toEqual(['1']);
  });

  test('the game switcher takes you to your WoW Forever ladders', async ({ page }) => {
    await page.goto('/wow');
    await page.getByRole('link', { name: 'Forever' }).click();

    await expect(page).toHaveURL('/wow-forever');
    await expect(page.getByRole('heading', { name: 'Forever ladder tracker' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Fresh Start' })).toBeVisible();
    await expect(page.getByText(/WoW Ladder/)).toHaveCount(0);
  });

  test('the game switcher takes you to your WoW Classic ladders', async ({ page }) => {
    await page.goto('/wow');
    await page.getByRole('link', { name: 'Classic' }).click();

    await expect(page).toHaveURL('/wow-classic');
    await expect(page.getByRole('heading', { name: 'Classic ladder tracker' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'One Life' })).toBeVisible();
    await expect(page.getByText(/WoW Ladder/)).toHaveCount(0);
  });

  test('the game switcher marks the game you are in', async ({ page }) => {
    await page.goto('/wow');
    const current = page.getByRole('navigation', { name: 'Games' }).locator('[aria-current=true]');
    await expect(current).toHaveText('Retail');

    await page.getByRole('link', { name: 'Forever' }).click();
    await expect(current).toHaveText('Forever');
  });

  test('the game switcher takes you from a ladder to another game', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [classicCharacter('Yolo', 22)],
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await expect(page.getByText('Yolo')).toBeVisible();
    await page.getByRole('link', { name: 'Forever' }).click();

    await expect(page).toHaveURL('/wow-forever');
    await expect(page.getByRole('heading', { name: 'Forever ladder tracker' })).toBeVisible();
  });
});
