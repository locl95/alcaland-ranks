import { describe, it, expect } from 'vitest';
import { passesPicks, togglePick } from './picks.ts';

describe('passesPicks', () => {
  it('lets everything through when nothing is picked', () => {
    expect(passesPicks([], 'Mage')).toBe(true);
    expect(passesPicks([], null)).toBe(true);
  });

  it('lets through any of the picked options', () => {
    expect(passesPicks(['Mage', 'Rogue'], 'Rogue')).toBe(true);
    expect(passesPicks(['Mage', 'Rogue'], 'Druid')).toBe(false);
    expect(passesPicks(['Mage', 'Rogue'], null)).toBe(false);
  });
});

describe('togglePick', () => {
  it('adds an option to the others, and takes it out again', () => {
    expect(togglePick(['Mage'], 'Rogue')).toEqual(['Mage', 'Rogue']);
    expect(togglePick(['Mage', 'Rogue'], 'Mage')).toEqual(['Rogue']);
  });
});
