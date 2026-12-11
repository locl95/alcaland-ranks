import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { ClassicLadder } from './classic-ladder.tsx';

const character = (
  name: string,
  level: number,
  overrides: Partial<ClassicCharacter> = {},
): ClassicCharacter => ({
  type: 'wow_classic',
  id: level,
  name,
  realm: 'Stitches',
  region: 'eu',
  level,
  isDead: false,
  isSelfFound: false,
  averageItemLevel: 20,
  equippedItemLevel: 18,
  characterClass: 'Warrior',
  race: 'Orc',
  gender: 'Female',
  faction: 'Horde',
  guild: null,
  experience: 0,
  items: [],
  stats: {
    health: 388,
    resource: { type: 'Rage', value: 100 },
    strength: 42,
    agility: 26,
    intellect: 18,
    stamina: 45,
    spirit: 27,
    attackPower: 103,
    mainHandStats: { minDamage: 50.75, maxDamage: 63.75, speed: 3.5, dps: 16.36 },
    offHandStats: { minDamage: 0, maxDamage: 0, speed: 0, dps: 0 },
    meleeCrit: 6.5,
    rangedCrit: 6.5,
    spellPower: 12,
    spellPenetration: 0,
    spellCrit: 5,
    manaRegen: 0,
    manaRegenCombat: 0,
    armor: 900,
    dodge: 5,
    parry: 5,
    block: 5,
    defense: 100,
    resistances: { fire: 0, shadow: 0, nature: 0, arcane: 0, holy: 0, frost: 7 },
  },
  specializations: { specializations: [] },
  lastLogin: '2026-11-05T20:00:00Z',
  avatar: null,
  alias: null,
  ...overrides,
});

const rowOf = (name: string) => screen.getByText(name).closest('tr')!;
// The first row is the header.
const order = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelector('.classic-character-name')!.textContent);

describe('ClassicLadder', () => {
  it('shows the places and levels won since the last snapshot', () => {
    render(
      <ClassicLadder
        characters={[character('Yolo', 22, { id: 1 }), character('Brakk', 14, { id: 2 })]}
        cachedCharacters={[character('Yolo', 10, { id: 1 }), character('Brakk', 12, { id: 2 })]}
      />,
    );

    expect(order()).toEqual(['Yolo', 'Brakk']);
    expect(within(rowOf('Yolo')).getByText('↑ 1')).toBeInTheDocument();
    expect(within(rowOf('Yolo')).getByText('+12')).toBeInTheDocument();
    expect(within(rowOf('Brakk')).getByText('↓ 1')).toBeInTheDocument();
  });

  it('shows who a character is and how far from the next level', () => {
    render(
      <ClassicLadder
        characters={[
          character('Yolo', 22, { alias: 'Dax', guild: 'Olympus', experience: 1000 }),
          character('Maxed', 60),
        ]}
        cachedCharacters={[]}
      />,
    );

    const yolo = rowOf('Yolo');
    expect(yolo).toHaveTextContent('Dax');
    expect(yolo).toHaveTextContent('<Olympus>');
    expect(yolo).toHaveTextContent('(EU) Stitches');
    expect(yolo).toHaveTextContent('1,000 / 27,300 XP');
    expect(rowOf('Maxed')).not.toHaveTextContent('XP');
  });

  it('marks who plays Self-Found and who has died', () => {
    render(
      <ClassicLadder
        characters={[
          character('Alive', 20, { isSelfFound: true }),
          character('Gone', 10, { isDead: true }),
        ]}
        cachedCharacters={[]}
      />,
    );

    expect(
      within(rowOf('Alive')).getByRole('button', { name: 'Self-Found Adventurer' }),
    ).toBeInTheDocument();
    expect(within(rowOf('Alive')).queryByRole('img', { name: 'Dead' })).not.toBeInTheDocument();
    expect(within(rowOf('Gone')).getByRole('img', { name: 'Dead' })).toBeInTheDocument();
  });

  it('filters by several classes at once, and by name or alias', async () => {
    render(
      <ClassicLadder
        characters={[
          character('Wari', 30),
          character('Magi', 20, { characterClass: 'Mage', alias: 'Dax' }),
          character('Huni', 10, { characterClass: 'Hunter' }),
        ]}
        cachedCharacters={[]}
      />,
    );
    const filter = screen.getByRole('group', { name: 'Class' });

    await userEvent.click(within(filter).getByRole('button', { name: 'Mage' }));
    expect(order()).toEqual(['Magi']);
    await userEvent.click(within(filter).getByRole('button', { name: 'Hunter' }));
    expect(order()).toEqual(['Magi', 'Huni']);

    await userEvent.type(screen.getByRole('searchbox'), 'dax');
    expect(order()).toEqual(['Magi']);
  });

  it('says so when nobody matches', async () => {
    render(<ClassicLadder characters={[character('Yolo', 22)]} cachedCharacters={[]} />);
    await userEvent.type(screen.getByRole('searchbox'), 'nobody');
    expect(screen.getByText('No characters match.')).toBeInTheDocument();
  });

  it('sorts by the column whose arrow is clicked', async () => {
    render(
      <ClassicLadder
        characters={[
          character('Wari', 30),
          character('Magi', 20, { characterClass: 'Mage' }),
          character('Huni', 10, { characterClass: 'Hunter' }),
        ]}
        cachedCharacters={[]}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Sort by class' }));
    expect(order()).toEqual(['Huni', 'Magi', 'Wari']);
    await userEvent.click(screen.getByRole('button', { name: 'Sort by level' }));
    expect(order()).toEqual(['Wari', 'Magi', 'Huni']);
  });
});
