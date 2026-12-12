import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EditMembersList } from './edit-members-list.tsx';

const makeMembers = (names: string[]) =>
  names.map((name) => ({ key: name, name, onRemove: vi.fn() }));

const ELEVEN = ['Lúcía', ...Array.from({ length: 10 }, (_, i) => `Char${i + 1}`)];

describe('EditMembersList', () => {
  beforeEach(() => localStorage.clear());

  it('lists them all, with nothing to search or page, while they fit one page', () => {
    render(<EditMembersList label="Characters" members={makeMembers(ELEVEN.slice(0, 10))} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('navigation')).toBeNull();
  });

  it('pages a longer list', async () => {
    render(<EditMembersList label="Characters" members={makeMembers(ELEVEN)} />);
    expect(screen.queryByText('Char10')).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));

    expect(screen.getByText('Char10')).toBeInTheDocument();
  });

  it('finds a member of another page by name, and takes it out', async () => {
    const members = makeMembers([...ELEVEN.slice(1), 'Lúcía']);
    render(<EditMembersList label="Characters" members={members} />);

    await userEvent.click(screen.getByRole('button', { name: 'Last page' }));
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'lucia');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: 'Remove Lúcía' }));

    expect(members[10].onRemove).toHaveBeenCalled();
  });

  it('says so when nobody matches', async () => {
    render(<EditMembersList label="Players" members={makeMembers(ELEVEN)} />);

    await userEvent.type(screen.getByRole('searchbox'), 'thrall');

    expect(screen.getByText('No players match.')).toBeInTheDocument();
  });

  it('does not send the form when Enter is pressed in the search', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <EditMembersList label="Characters" members={makeMembers(ELEVEN)} />
        <button type="submit">Save</button>
      </form>,
    );

    await userEvent.type(screen.getByRole('searchbox'), 'char{Enter}');

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
