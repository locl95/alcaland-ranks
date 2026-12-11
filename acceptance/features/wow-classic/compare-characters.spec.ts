import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity, LIONHEART_HELM } from '../../mocks/wow-classic';
import { mockWowhead } from '../../mocks/wow-forever';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: comparing characters', () => {
  test('picking two characters puts their gear, stats and talents side by side', async ({
    page,
  }) => {
    await seedAuth(page);
    await mockWowhead(page);
    const { stats } = classicCharacter('Anyone', 60);
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [
        classicCharacter('Yolo', 60, { items: [LIONHEART_HELM] }),
        classicCharacter('Brakk', 14),
        classicCharacter('Gond', 41, { stats: { ...stats, strength: 80 } }),
      ],
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Compare Characters' }).click();
    await page.getByText('Yolo').click();
    await page.getByText('Gond').click();
    await page.getByRole('button', { name: 'Compare', exact: true }).click();

    const comparison = page.getByRole('region', { name: 'Character comparison' });
    await expect(comparison.getByRole('row', { name: 'Strength' })).toHaveText('42Strength80');
    await expect(
      comparison
        .getByRole('region', { name: 'Equipment of Yolo' })
        .getByRole('button', { name: 'Lionheart Helm' }),
    ).toBeVisible();
    await expect(comparison.getByTitle('Talents of Gond on Wowhead')).toBeVisible();
    await expect(page.getByText('Brakk')).toHaveCount(0);

    await comparison.getByRole('button', { name: 'Close' }).click();
    await expect(page.getByText('Brakk')).toBeVisible();
  });
});
