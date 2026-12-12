import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EditView } from './edit-view.tsx';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';

const mockCheckEntitiesExist = vi.fn();

vi.mock('@/shared/api/httpClient.ts', () => ({
  serviceRequest: (...args: unknown[]) => mockCheckEntitiesExist(...args),
}));

const notFound = (name: string, realm = 'tarren-mill') => ({
  exist: [],
  nonExisting: [{ name, region: 'eu', realm }],
  unchecked: [],
});

vi.mock('@/games/wow/components/realm-select.tsx', () => ({
  RealmSelect: ({
    region,
    realm,
    onRegionChange,
    onRealmChange,
  }: {
    region: string;
    realm: string;
    onRegionChange: (v: string) => void;
    onRealmChange: (v: string) => void;
  }) => (
    <>
      <select
        data-testid="region-select"
        value={region}
        onChange={(e) => onRegionChange(e.target.value)}
      >
        <option value="eu">EU</option>
        <option value="us">NA</option>
      </select>
      <select
        data-testid="realm-select"
        value={realm}
        onChange={(e) => onRealmChange(e.target.value)}
      >
        <option value="">Realm</option>
        <option value="tarren-mill">Tarren Mill</option>
        <option value="silvermoon">Silvermoon</option>
        <option value="zuljin">Zul&apos;jin</option>
      </select>
    </>
  ),
}));

const makeProfile = (id: number, name: string, score: number | null = 2000): WowProfile => ({
  id,
  name,
  realm: 'Tarren Mill',
  region: 'eu',
  score,
  class: 'Warrior',
  spec: 'Arms',
  quantile: 1,
  race: 'Human',
  faction: 'alliance',
  equippedItemLevel: 330,
  alias: null,
  mythicPlusBestRuns: [],
  mythicPlusRecentRuns: [],
  mythicPlusRanks: {
    overall: { world: 1, region: 1, realm: 1 },
    class: { world: 1, region: 1, realm: 1 },
    specs: [],
  },
});

const renderEdit = (characters: WowProfile[]) => {
  const onSave = vi.fn().mockResolvedValue(null);
  const onClose = vi.fn();
  render(<EditView characters={characters} onClose={onClose} onSave={onSave} />);
  return { onSave, onClose };
};

/** Fills the row at the bottom, the one always left empty for the next character. */
const addCharacter = async (name: string, realm = 'tarren-mill') => {
  await userEvent.type(screen.getAllByPlaceholderText('Name').slice(-1)[0], name);
  await userEvent.selectOptions(screen.getAllByTestId('realm-select').slice(-1)[0], realm);
  await userEvent.click(screen.getByTitle('Add'));
};

const saveButton = () => screen.getByRole('button', { name: 'Save' });

describe('EditView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCheckEntitiesExist.mockResolvedValue({ exist: [], nonExisting: [], unchecked: [] });
  });

  it('lists the characters by score, with what tells them apart', () => {
    renderEdit([makeProfile(1, 'Mid', 2000), makeProfile(2, 'Top', 3200)]);

    const [first, second] = screen.getAllByRole('listitem');
    expect(first).toHaveTextContent('Top');
    expect(first).toHaveTextContent('Warrior');
    expect(first).toHaveTextContent('Arms · Tarren Mill');
    expect(first).toHaveTextContent('EU');
    expect(first).toHaveTextContent((3200).toLocaleString());
    expect(second).toHaveTextContent('Mid');
  });

  it('lists a character without a score, so saving does not drop them', async () => {
    const { onSave } = renderEdit([makeProfile(1, 'Arthas'), makeProfile(2, 'Newbie', null)]);
    expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Newbie');

    await userEvent.click(screen.getByRole('button', { name: 'Remove Arthas' }));
    await userEvent.click(saveButton());

    expect(onSave).toHaveBeenCalledWith([expect.objectContaining({ name: 'Newbie' })]);
  });

  it('saves the characters that stay as they were, plus the added ones, and closes', async () => {
    const arthas = { ...makeProfile(1, 'Arthas'), alias: 'The Lich King' };
    const { onSave, onClose } = renderEdit([arthas, makeProfile(2, 'Jaina')]);

    await userEvent.click(screen.getByRole('button', { name: 'Remove Jaina' }));
    await addCharacter('Sylvanas', 'silvermoon');
    await addCharacter('Thrall');
    expect(screen.getAllByTitle('Character found')).toHaveLength(2);
    await userEvent.click(saveButton());

    const [saved] = onSave.mock.calls[0];
    expect(saved).toEqual([
      arthas,
      expect.objectContaining({ name: 'Sylvanas', realm: 'silvermoon', region: 'eu', score: null }),
      expect.objectContaining({ name: 'Thrall', realm: 'tarren-mill', region: 'eu', score: null }),
    ]);
    // The ladder tells its rows apart by id.
    expect(new Set(saved.map((c: WowProfile) => c.id)).size).toBe(3);
    expect(onClose).toHaveBeenCalled();
  });

  it('can only be saved once something has changed', async () => {
    renderEdit([makeProfile(1, 'Arthas')]);
    expect(saveButton()).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Remove Arthas' }));
    expect(saveButton()).toBeEnabled();
  });

  it('stays open with the error when saving fails', async () => {
    const { onSave, onClose } = renderEdit([makeProfile(1, 'Arthas')]);
    onSave.mockResolvedValue('This ladder has more characters than allowed.');

    await userEvent.click(screen.getByRole('button', { name: 'Remove Arthas' }));
    await userEvent.click(saveButton());

    expect(screen.getByText('This ladder has more characters than allowed.')).toBeInTheDocument();
    expect(saveButton()).toBeEnabled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('blocks saving a character that does not exist', async () => {
    mockCheckEntitiesExist.mockResolvedValue(notFound('Fake'));
    renderEdit([makeProfile(1, 'Arthas')]);

    await addCharacter('Fake');

    expect(await screen.findByText(/Fake was not found/)).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });

  it('rejects a character already in the ladder, though it names its realm in full', async () => {
    renderEdit([{ ...makeProfile(1, 'Arthas'), realm: "Zul'jin" }]);

    await addCharacter('arthas', 'zuljin');

    expect(screen.getByText('arthas is already in this ladder.')).toBeInTheDocument();
    expect(saveButton()).toBeDisabled();
  });
});
