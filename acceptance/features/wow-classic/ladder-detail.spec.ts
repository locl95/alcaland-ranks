import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { ladder, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic ladder detail', () => {
  test.beforeEach(async ({ page }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [ladder('WOW_CLASSIC', VALID_VIEW_ID, 'One Life')],
      members: [
        classicCharacter('Brakk', 14, { id: 2, guild: null }),
        classicCharacter('Yolo', 22, { id: 1, characterClass: 'Mage' }),
      ],
      membersBefore: [
        classicCharacter('Brakk', 12, { id: 2 }),
        classicCharacter('Yolo', 10, { id: 1 }),
      ],
    });
  });

  test('opens a ladder from the landing, ranked by level and with what each one gained', async ({
    page,
  }) => {
    await page.goto('/wow-classic');
    await page.getByText('One Life').click();

    await expect(page).toHaveURL(`/wow-classic/${VALID_VIEW_ID}`);
    const rows = page.locator('tbody').getByRole('row');
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(0)).toContainText('Yolo');
    await expect(rows.nth(0)).toContainText('<Olympus>');
    await expect(rows.nth(0)).toContainText("(EU) Nek'Rosh");
    await expect(rows.nth(0)).toContainText('↑ 1');
    await expect(rows.nth(0)).toContainText('+12');
    await expect(rows.nth(1)).toContainText('Brakk');
    await expect(rows.nth(1)).toContainText('↓ 1');
  });

  test('picking a class leaves only its characters', async ({ page }) => {
    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await expect(page.getByText('Brakk')).toBeVisible();

    await page.getByRole('button', { name: 'Mage' }).click();

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.getByText('Brakk')).toHaveCount(0);
  });
});
