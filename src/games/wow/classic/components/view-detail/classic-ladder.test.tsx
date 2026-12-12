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
        pending={[]}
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
        pending={[]}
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
        pending={[]}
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
        pending={[]}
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

  it('crosses the classes picked with the races, and clears both at once', async () => {
    render(
      <ClassicLadder
        characters={[
          character('Wari', 30),
          character('Magi', 20, { characterClass: 'Mage', race: 'Undead' }),
          character('Roga', 10, { characterClass: 'Rogue', race: 'Undead' }),
        ]}
        cachedCharacters={[]}
        pending={[]}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Undead' }));
    expect(order()).toEqual(['Magi', 'Roga']);
    await userEvent.click(screen.getByRole('button', { name: 'Mage' }));
    await userEvent.click(screen.getByRole('button', { name: 'Warrior' }));
    expect(order()).toEqual(['Magi']);

    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(order()).toEqual(['Wari', 'Magi', 'Roga']);
  });

  it("opens a character's gear, stats and talents from anywhere on the row", async () => {
    render(
      <ClassicLadder
        characters={[
          character('Yolo', 22, {
            id: 1,
            equippedItemLevel: 24,
            specializations: {
              specializations: [{ name: 'Arms', points: 3, talents: [{ id: 124, rank: 3 }] }],
            },
          }),
        ]}
        cachedCharacters={[character('Yolo', 22, { id: 1, equippedItemLevel: 18 })]}
        pending={[]}
      />,
    );
    const details = screen.getByRole('button', { name: 'Details of Yolo' });
    expect(details).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(screen.getByText('Yolo'));

    expect(details).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Item Level 24')).toHaveTextContent('+6');
    const gear = screen.getByRole('region', { name: 'Equipment of Yolo' });
    expect(within(gear).getByRole('img', { name: 'Head: empty' })).toBeInTheDocument();
    const stats = screen.getByRole('region', { name: 'Stats of Yolo' });
    expect(within(stats).getByText('Spell Power').nextSibling).toHaveTextContent(/^12$/);
    expect(within(stats).getByText('Frost').nextSibling).toHaveTextContent('7');
    expect(screen.getByTitle('Talents of Yolo on Wowhead')).toHaveAttribute(
      'src',
      'https://www.wowhead.com/classic/en/talent-calc/embed/warrior/3',
    );

    await userEvent.click(details);
    expect(screen.queryByRole('region', { name: 'Stats of Yolo' })).not.toBeInTheDocument();
  });

  it("does not open the row when a mark's tooltip is asked for", async () => {
    render(
      <ClassicLadder
        characters={[character('Yolo', 22, { isSelfFound: true })]}
        cachedCharacters={[]}
        pending={[]}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Self-Found Adventurer' }));

    expect(screen.getByText(/Unable to trade/)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Stats of Yolo' })).not.toBeInTheDocument();
  });

  it("says so when the talents aren't in Wowhead's trees for the class", async () => {
    render(
      <ClassicLadder
        characters={[
          character('Yolo', 22, {
            specializations: {
              specializations: [{ name: 'Frost', points: 1, talents: [{ id: 1649, rank: 1 }] }],
            },
          }),
        ]}
        cachedCharacters={[]}
        pending={[]}
      />,
    );
    await userEvent.click(screen.getByText('Yolo'));

    expect(screen.getByText("These talents can't be shown on Wowhead yet.")).toBeInTheDocument();
  });

  it('shows who is syncing or being deleted, until a class filter leaves them out', async () => {
    render(
      <ClassicLadder
        characters={[character('Yolo', 22)]}
        cachedCharacters={[]}
        pending={[
          { entity: { name: 'Brakk', realm: 'stitches', region: 'eu' }, status: 'syncing' },
          { entity: { name: 'Gone', realm: 'stitches', region: 'eu' }, status: 'deleting' },
        ]}
      />,
    );
    expect(rowOf('Brakk')).toHaveTextContent('Syncing…');
    expect(rowOf('Gone')).toHaveTextContent('Deleting…');

    await userEvent.click(screen.getByRole('button', { name: 'Warrior' }));
    expect(screen.queryByText('Brakk')).not.toBeInTheDocument();
  });

  it('compares the two characters picked, then goes back to the ladder', async () => {
    render(
      <ClassicLadder
        characters={[character('Yolo', 30), character('Brakk', 20), character('Gond', 10)]}
        cachedCharacters={[]}
        pending={[]}
      />,
    );
    expect(screen.queryByRole('button', { name: 'Compare Yolo' })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Compare Characters' }));
    await userEvent.click(screen.getByText('Yolo'));
    expect(screen.queryByRole('button', { name: 'Compare' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByText('Gond'));
    // Two at most: a third is not picked.
    await userEvent.click(screen.getByText('Brakk'));
    expect(screen.getByRole('button', { name: 'Compare Brakk' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Compare' }));

    const comparison = screen.getByRole('region', { name: 'Character comparison' });
    expect(within(comparison).getByRole('heading', { name: 'Yolo' })).toBeInTheDocument();
    expect(within(comparison).getByRole('heading', { name: 'Gond' })).toBeInTheDocument();
    expect(within(comparison).getByRole('row', { name: '42 Strength 42' })).toBeInTheDocument();

    await userEvent.click(within(comparison).getByRole('button', { name: 'Close' }));
    expect(order()).toEqual(['Yolo', 'Brakk', 'Gond']);
  });

  it('says so when nobody matches', async () => {
    render(
      <ClassicLadder characters={[character('Yolo', 22)]} cachedCharacters={[]} pending={[]} />,
    );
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
        pending={[]}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Sort by class' }));
    expect(order()).toEqual(['Huni', 'Magi', 'Wari']);
    await userEvent.click(screen.getByRole('button', { name: 'Sort by level' }));
    expect(order()).toEqual(['Wari', 'Magi', 'Huni']);
  });
});
