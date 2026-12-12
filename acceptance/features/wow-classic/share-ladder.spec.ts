import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: a shared ladder', () => {
  test('someone else opening a shared link sees the ladder, without the Edit button', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [classicCharacter('Yolo', 22)],
      owner: null,
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });
});
