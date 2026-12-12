import { FormEvent } from 'react';
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CharacterRef } from '@/games/wow/classic/model/character.ts';
import { useEditClassicViewForm } from './useEditClassicViewForm.ts';

const mockServiceRequest = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceRequest: (...args: unknown[]) => mockServiceRequest(...args),
}));

const DEAD = { name: 'Gone', realm: 'nekrosh', region: 'eu', alias: null, blizzardId: 1 };
const YOLO = { name: 'Yolo', realm: 'nekrosh', region: 'eu', alias: 'Dax', blizzardId: 2 };
const onSave = vi.fn();
const onClose = vi.fn();
const submitEvent = { preventDefault: vi.fn() } as unknown as FormEvent;

const renderForm = () =>
  renderHook(() => useEditClassicViewForm([DEAD, YOLO], 'ERA_HARDCORE', onSave, onClose));

async function addCharacter(
  result: { current: ReturnType<typeof useEditClassicViewForm> },
  character: Partial<CharacterRef>,
) {
  const rowId = result.current.rows[result.current.rows.length - 1].id;
  act(() => result.current.updateRow(rowId, character));
  await act(async () => result.current.verifyRow(rowId));
}

describe('useEditClassicViewForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [], unchecked: [] });
    onSave.mockResolvedValue(null);
  });

  it('saves the members that stay with their id, plus the added ones', async () => {
    const { result } = renderForm();
    act(() => result.current.removeMember(YOLO));
    await addCharacter(result, { name: 'Brakk', realm: 'stitches' });

    await act(() => result.current.handleSubmit(submitEvent));

    expect(onSave).toHaveBeenCalledWith([DEAD, { name: 'Brakk', realm: 'stitches', region: 'eu' }]);
    expect(onClose).toHaveBeenCalled();
  });

  it('looks characters up in the mode of the ladder', async () => {
    const { result } = renderForm();
    await addCharacter(result, { name: 'Brakk', realm: 'stitches' });

    expect(mockServiceRequest.mock.calls[0][2].entities[0].mode).toBe('ERA_HARDCORE');
  });

  it('blocks adding a character already in the ladder', async () => {
    const { result } = renderForm();
    await addCharacter(result, { name: 'yolo', realm: 'nekrosh' });

    expect(result.current.errorMessage).toBe('yolo is already in this ladder.');
    expect(result.current.canSave).toBe(false);
  });

  it('asks to save the removal of a dead character before adding one of the same name', async () => {
    const { result } = renderForm();
    act(() => result.current.removeMember(DEAD));
    expect(result.current.canSave).toBe(true);
    await addCharacter(result, { name: 'Gone', realm: 'nekrosh' });

    expect(result.current.errorMessage).toBe(
      'Gone is being removed: save first, then add the new one.',
    );
    expect(result.current.canSave).toBe(false);
  });

  it('keeps the dialog open with the error when saving fails', async () => {
    onSave.mockResolvedValue('This ladder has more characters than allowed.');
    const { result } = renderForm();
    act(() => result.current.removeMember(YOLO));

    await act(() => result.current.handleSubmit(submitEvent));

    expect(result.current.errorMessage).toBe('This ladder has more characters than allowed.');
    expect(onClose).not.toHaveBeenCalled();
  });
});
