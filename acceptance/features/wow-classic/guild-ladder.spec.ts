import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: a guild ladder', () => {
  test.beforeEach(({ page }) => seedAuth(page));

  test('the owner creates a ladder of a whole guild from its name and realm', async ({ page }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      ladders: [],
    });

    await page.goto('/wow-classic');
    await page.getByRole('button', { name: 'Create your first ladder' }).click();
    await page.getByRole('button', { name: 'Guild', exact: true }).click();
    await expect(page.getByLabel('Ladder name')).toHaveCount(0);
    await page.getByLabel('Guild name').fill('Olympus');
    await page.getByPlaceholder('Realm').fill('sti');
    await page.getByText('Stitches').click();
    await page.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.getByTitle('Guild found')).toBeVisible();
    await page.getByRole('button', { name: 'Create', exact: true }).click();

    await expect(page.getByRole('heading', { name: 'Olympus' })).toBeVisible();
    expect(backend.created()).toEqual({
      name: 'Olympus',
      entities: [
        { type: 'wow', name: 'Olympus', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    } satisfies LadderRequest<ClassicEntity>);
  });

  // The backend keeps a guild ladder's characters in step with the roster.
  test('the owner of a guild ladder does not get the Edit button', async ({ page }) => {
    await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [classicCharacter('Yolo', 22)],
      extraArguments: { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: true },
    });

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);

    await expect(page.getByText('Yolo')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit' })).toHaveCount(0);
  });
});
