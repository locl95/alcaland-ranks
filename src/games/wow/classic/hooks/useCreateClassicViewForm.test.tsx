import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { FormEvent } from 'react';
import { ApiError } from '@/shared/api/ApiError.ts';
import { CharacterRef } from '@/games/wow/classic/model/character.ts';
import { useCreateClassicViewForm } from './useCreateClassicViewForm.ts';

const mockUserRequest = vi.fn();
const mockServiceRequest = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  userRequest: (...args: unknown[]) => mockUserRequest(...args),
  serviceRequest: (...args: unknown[]) => mockServiceRequest(...args),
}));

const onClose = vi.fn();
const onCreateView = vi.fn();

type Form = { current: ReturnType<typeof useCreateClassicViewForm> };

const renderForm = () => renderHook(() => useCreateClassicViewForm(onClose, onCreateView));

async function addCharacter(result: Form, character: Partial<CharacterRef>) {
  const rowId = result.current.rows[result.current.rows.length - 1].id;
  act(() => result.current.updateRow(rowId, character));
  await act(async () => result.current.verifyRow(rowId));
}

const submit = (result: Form) =>
  act(async () => result.current.handleSubmit({ preventDefault: () => {} } as FormEvent));

describe('useCreateClassicViewForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUserRequest.mockResolvedValue({ id: 'op-123', resourceId: 'view-123' });
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [], unchecked: [] });
  });

  it('creates a Hardcore ladder, the mode it starts on', async () => {
    const { result } = renderForm();
    act(() => result.current.setName('Crew'));
    await addCharacter(result, { name: 'Yolo ', realm: 'stitches' });
    await submit(result);

    const extraArguments = { type: 'wow_classic', mode: 'ERA_HARDCORE', isGuild: false };
    expect(mockUserRequest).toHaveBeenCalledWith('POST', '/views', {
      name: 'Crew',
      entities: [
        { type: 'wow', name: 'Yolo', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      published: true,
      featured: false,
      game: 'WOW_CLASSIC',
      extraArguments,
    });
    expect(onCreateView).toHaveBeenCalledWith(
      expect.objectContaining({
        operationId: 'op-123',
        simpleView: expect.objectContaining({ id: 'view-123', extraArguments }),
      }),
    );
    expect(onClose).toHaveBeenCalled();
  });

  it('starts the characters over when the mode changes, since each has its own realms', async () => {
    const { result } = renderForm();
    await addCharacter(result, { name: 'Yolo', realm: 'stitches' });
    act(() => result.current.selectMode('ERA'));

    expect(result.current.mode).toBe('ERA');
    expect(result.current.rows).toHaveLength(1);
    expect(result.current.rows[0]).toMatchObject({ name: '', realm: '', status: 'draft' });
  });

  it('flags a character the backend cannot find and blocks submitting', async () => {
    mockServiceRequest.mockResolvedValue({
      exist: [],
      nonExisting: [{ name: 'nobody', realm: 'stitches', region: 'eu' }],
      unchecked: [],
    });
    const { result } = renderForm();
    act(() => result.current.setName('Crew'));
    await addCharacter(result, { name: 'Nobody', realm: 'stitches' });

    expect(result.current.errorMessage).toBe(
      'Nobody was not found. Check the name, realm and region.',
    );
    expect(result.current.canSubmit).toBe(false);
  });

  it('only takes the same name for a duplicate on the same realm', async () => {
    const { result } = renderForm();
    await addCharacter(result, { name: 'Yolo', realm: 'stitches' });
    await addCharacter(result, { name: 'Yolo', realm: 'nekrosh' });
    expect(result.current.errorMessage).toBeNull();

    await addCharacter(result, { name: 'yolo', realm: 'stitches' });
    expect(result.current.errorMessage).toBe('yolo is already in this ladder.');
  });

  it('explains when the ladder has more characters than allowed', async () => {
    mockUserRequest.mockRejectedValue(new ApiError(400, 'too many', 'TOO_MANY_ENTITIES'));
    const { result } = renderForm();
    act(() => result.current.setName('Crew'));
    await addCharacter(result, { name: 'Yolo', realm: 'stitches' });
    await submit(result);

    expect(result.current.errorMessage).toBe('This ladder has more characters than allowed.');
    expect(onClose).not.toHaveBeenCalled();
  });
});
