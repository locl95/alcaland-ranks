// Layout rule: the character panel reads in order on a phone and uses the width on a wide
// screen, with Wowhead's three talent trees fitting beside the equipment. Getting the trees
// to fit without a sideways scroll took several rounds; this keeps it that way.
import { test, expect, Page } from '@playwright/test';
import { seedAuth } from '../mocks/account';
import { makeSimpleView, mockOwnViews } from '../mocks/views';
import { API, VALID_VIEW_ID } from '../constants';
import { ARCANE, BRAWLERS_HOOD, foreverCharacter } from '../mocks/wow-forever';

const openDaxan = async (page: Page) => {
  // The panel slides open; measured mid-slide, its parts would be a fraction off.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`/wow-forever/${VALID_VIEW_ID}`);
  await page.getByRole('button', { name: /Daxan Windfury/ }).click();
  // The web fonts set the titles' height: measured before they load, the parts are a few
  // pixels off.
  await page.evaluate(() => document.fonts.ready);

  const part = async (name: string) => {
    const region = page.getByRole('region', { name: `${name} of Daxan Windfury` });
    await expect(region).toBeVisible();
    return (await region.boundingBox())!;
  };
  return {
    pvp: await part('PvP'),
    professions: await part('Professions'),
    equipment: await part('Equipment'),
    stats: await part('Stats'),
    talents: await part('Talents'),
  };
};

// What each part shows is covered in features/wow-forever/ladder-detail.spec.ts.
test.describe("WoW Forever character panel's layout", () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://www.wowhead.com/**', (route) => route.abort());
    await seedAuth(page);
    await mockOwnViews(
      page,
      [makeSimpleView(VALID_VIEW_ID, 'Fresh Start', 'testuser', 'WOW_FOREVER')],
      'wow_forever',
    );
    for (const path of ['data', 'cached-data']) {
      await page.route(`${API}/views/${VALID_VIEW_ID}/${path}`, (route) =>
        route.fulfill({
          json: {
            viewName: 'Fresh Start',
            data: [
              foreverCharacter('Daxan', 'Windfury', 43, {
                characterClass: 'Mage',
                items: [BRAWLERS_HOOD],
                talents: [ARCANE],
                pvp: { honorableKills: 68, rank: 0 },
                professions: {
                  primaries: [
                    { id: 186, name: 'Mining', skillPoints: 202, maxSkillPoints: 225, icon: null },
                  ],
                  secondaries: [
                    { id: 185, name: 'Cooking', skillPoints: 4, maxSkillPoints: 75, icon: null },
                  ],
                },
              }),
            ],
          },
        }),
      );
    }
  });

  test('on a phone, stacks PvP, professions, equipment, stats, then talents', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const { pvp, professions, equipment, stats, talents } = await openDaxan(page);

    expect(pvp.y + pvp.height).toBeLessThanOrEqual(professions.y);
    expect(professions.y + professions.height).toBeLessThanOrEqual(equipment.y);
    expect(equipment.y + equipment.height).toBeLessThanOrEqual(stats.y);
    expect(stats.y + stats.height).toBeLessThanOrEqual(talents.y);
  });

  test('on a wide screen, puts PvP beside the professions, over the equipment beside the talents, over the stats', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const { pvp, professions, equipment, stats, talents } = await openDaxan(page);

    expect(pvp.x + pvp.width).toBeLessThanOrEqual(professions.x);
    expect(pvp.y + pvp.height).toBeLessThanOrEqual(equipment.y);
    expect(professions.y + professions.height).toBeLessThanOrEqual(talents.y);
    expect(equipment.x + equipment.width).toBeLessThanOrEqual(talents.x);
    expect(talents.y).toBe(equipment.y);
    expect(professions.x).toBe(talents.x);
    expect(
      Math.max(equipment.y + equipment.height, talents.y + talents.height),
    ).toBeLessThanOrEqual(stats.y);
    expect(stats.x).toBe(equipment.x);
    expect(stats.x + stats.width).toBe(talents.x + talents.width);

    // Wowhead's three trees fit beside the equipment, with no scrolling sideways to reach the last.
    const calc = page.locator('.talent-trees-window');
    const { scrollWidth, clientWidth } = await calc.evaluate((window) => ({
      scrollWidth: window.scrollWidth,
      clientWidth: window.clientWidth,
    }));
    expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
  });
});
