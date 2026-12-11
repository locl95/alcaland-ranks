import { describe, it, expect, vi, beforeEach } from 'vitest';
import { verifyCharacter } from './classic-entity-api.ts';

const mockServiceRequest = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceRequest: (...args: unknown[]) => mockServiceRequest(...args),
}));

const YOLO = { name: 'Yolo', realm: 'stitches', region: 'eu' };
// The backend answers with the name it stored, in lower case.
const STORED = { name: 'yolo', realm: 'stitches', region: 'eu' };

describe('verifyCharacter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('asks for the character in the mode of the ladder', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [STORED], nonExisting: [], unchecked: [] });

    expect(await verifyCharacter(YOLO, 'ERA_HARDCORE')).toBe('valid');
    expect(mockServiceRequest).toHaveBeenCalledWith('POST', '/entities/exists', {
      entities: [
        { type: 'wow', name: 'Yolo', realm: 'stitches', region: 'eu', mode: 'ERA_HARDCORE' },
      ],
      game: 'WOW_CLASSIC',
    });
  });

  it('is invalid when Blizzard does not know the character', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [STORED], unchecked: [] });
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('invalid');
  });

  it('is unverified when Blizzard could not be asked', async () => {
    mockServiceRequest.mockResolvedValue({ exist: [], nonExisting: [], unchecked: [STORED] });
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('unverified');
  });

  it('is unverified when the request fails', async () => {
    mockServiceRequest.mockRejectedValue(new Error('network'));
    expect(await verifyCharacter(YOLO, 'ERA')).toBe('unverified');
  });
});
