import { test, expect } from '@playwright/test';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';
import { seedAuth } from '../../mocks/account';
import { mockLadderBackend, SyncRequest } from '../../mocks/ladders';
import { classicCharacter, ClassicEntity } from '../../mocks/wow-classic';
import { VALID_VIEW_ID } from '../../constants';

test.describe('WoW Classic: syncing a ladder', () => {
  test('syncing brings the ladder up to date, then it waits before it can sync again', async ({
    page,
  }) => {
    await seedAuth(page);
    const backend = await mockLadderBackend<ClassicCharacter, ClassicEntity>(page, {
      game: 'WOW_CLASSIC',
      members: [classicCharacter('Yolo', 22, { id: 1 })],
    });
    backend.membersAfterSync = [classicCharacter('Yolo', 23, { id: 1, isDead: true })];

    await page.goto(`/wow-classic/${VALID_VIEW_ID}`);
    const yolo = page.getByRole('row').filter({ hasText: 'Yolo' });
    await expect(yolo).toContainText('Level 22');
    await page.getByRole('button', { name: 'Sync' }).click();

    await expect(page.getByRole('button', { name: 'Syncing...' })).toBeDisabled();
    expect(backend.syncRequested()).toEqual({
      type: 'CACHE_GAME_VIEW_DATA_TASK',
      arguments: { viewId: VALID_VIEW_ID },
    } satisfies SyncRequest);
    // The task is polled every 2s.
    await expect(yolo).toContainText('Level 23', { timeout: 10_000 });
    await expect(yolo.getByRole('img', { name: 'Dead' })).toBeVisible();
    // The button counts down to the next sync, and waits for it.
    await expect(page.getByTitle(/^Next sync in/)).toBeDisabled();
  });
});
