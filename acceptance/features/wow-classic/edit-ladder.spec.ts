import { test, expect, Page } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { LadderRequest, mockLadderBackend } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

const HARDCORE = { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false } as const;

const fallen = classicCharacter('Fallen', 41, { id: 1, isDead: true, alias: 'Dax' });
const yolo = classicCharacter('Yolo', 22, { id: 2 });
const brakk = classicCharacter('Brakk', 14, { id: 3, realm: 'Stitches', guild: 'Frontier' });

const rowOf = (page: Page, name: string) => page.getByRole('row').filter({ hasText: name });

test.describe('WoW Classic: editing a ladder', () => {
  test.beforeEach(({ page }) => seedAuth(page));

  test('the owner removes and adds characters, who sync in place, and the dead ones stay', async ({
    page,
  }) => {
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [fallen, yolo],
      extraArguments: HARDCORE,
    });
    backend.operationStatus = 'PENDING';

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    await page.getByRole('button', { name: 'Edit' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Remove Yolo' }).click();
    await dialog.getByLabel('Name', { exact: true }).fill('Brakk');
    await dialog.getByPlaceholder('Realm').fill('sti');
    await dialog.getByText('Stitches').click();
    await dialog.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(dialog.getByTitle('Character found')).toBeVisible();
    await dialog.getByRole('button', { name: 'Save' }).click();

    await expect(dialog).toBeHidden();
    // Fallen goes with their id: Blizzard may no longer know a dead character by name.
    expect(backend.edited()).toEqual({
      name: 'My Ladder',
      entities: [
        {
          type: 'wow',
          name: 'Fallen',
          realm: 'nekrosh',
          region: 'eu',
          mode: 'ERA_HARDCORE',
          alias: 'Dax',
          blizzardId: 1,
        },
        { type: 'wow', name: 'Brakk', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
    } satisfies LadderRequest<ClassicEntity>);
    await expect(rowOf(page, 'Brakk')).toContainText('Syncing…');
    await expect(rowOf(page, 'Yolo')).toContainText('Deleting…');

    backend.members = [fallen, brakk];
    backend.operationStatus = 'COMPLETED';

    await expect(rowOf(page, 'Brakk')).toContainText('<Frontier>');
    await expect(page.getByText(/Syncing…|Deleting…/)).toHaveCount(0);
    await expect(rowOf(page, 'Yolo')).toHaveCount(0);
    await expect(rowOf(page, 'Fallen').getByRole('img', { name: 'Dead' })).toBeVisible();
  });

  // The backend tells of a character it couldn't sync in two ways: the operation fails, or it
  // completes without them.
  for (const [outcome, status] of [
    ['the operation fails', 'FAILED'],
    ['the operation completes without them', 'COMPLETED'],
  ] as const) {
    test(`a character the backend could not sync is listed in an error dialog, when ${outcome}`, async ({
      page,
    }) => {
      const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
        game: 'WOW_CLASSIC',
        members: [yolo],
        extraArguments: HARDCORE,
      });
      backend.operationStatus = status;

      await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
      await page.getByRole('button', { name: 'Edit' }).click();
      const editDialog = page.getByRole('dialog');
      await editDialog.getByLabel('Name', { exact: true }).fill('Brakk');
      await editDialog.getByPlaceholder('Realm').fill('sti');
      await editDialog.getByText('Stitches').click();
      await editDialog.getByRole('button', { name: 'Add', exact: true }).click();
      await expect(editDialog.getByTitle('Character found')).toBeVisible();
      await editDialog.getByRole('button', { name: 'Save' }).click();

      const errorDialog = page.getByRole('dialog', { name: "Some characters couldn't be synced" });
      await expect(errorDialog.getByText('Brakk')).toBeVisible();
      await expect(page.getByText('Syncing…')).toHaveCount(0);
      await errorDialog.getByRole('button', { name: 'Got it' }).click();
      await expect(errorDialog).toBeHidden();
    });
  }
});
