// Layout rule: on a phone, a LoL ladder fits the screen. Its last column, the LP gained, was
// cut off at the edge, with nothing to tell that the table scrolled.
import { test, expect } from '@playwright/test';
import { seedAuth } from '../mocks/account';
import { mockLadderBackend } from '../mocks/ladders';
import { lolPlayer, mockDataDragon, rankedLeague } from '../mocks/lol';
import { API, VALID_VIEW_ID } from '../constants';

test('on a phone, a LoL ladder shows the LP gained without scrolling sideways', async ({ page }) => {
  const faker = (leaguePoints: number) =>
    lolPlayer('Faker the Great', rankedLeague('GRANDMASTER', 'I', leaguePoints), undefined);
  await seedAuth(page);
  await mockDataDragon(page);
  await mockLadderBackend(page, { game: 'LOL', members: [faker(812)] });
  await page.route(`${API}/views/${VALID_VIEW_ID}/cached-data`, (route) =>
    route.fulfill({ json: { viewName: 'My Ladder', data: [faker(700)] } }),
  );

  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(`/lol/${VALID_VIEW_ID}`);

  await expect(page.getByText('+112')).toBeInViewport({ ratio: 1 });
  const hidden = await page
    .locator('.lol-table-wrap')
    .evaluate((table) => table.scrollWidth - table.clientWidth);
  expect(hidden).toBe(0);
});
