import { describe, it, expect } from 'vitest';
import { formatXp, levelProgress } from './experience.ts';

describe('levelProgress', () => {
  it('measures the experience against what the level takes', () => {
    expect(levelProgress(1, 100)).toEqual({ experience: 100, required: 400, fraction: 0.25 });
  });

  it('knows the last level before the cap', () => {
    expect(levelProgress(59, 0)).toEqual({ experience: 0, required: 209800, fraction: 0 });
  });

  it('has nothing to show at the level cap', () => {
    expect(levelProgress(60, 0)).toBeNull();
  });

  it('never fills past the end', () => {
    expect(levelProgress(1, 500)?.fraction).toBe(1);
  });
});

describe('formatXp', () => {
  it('groups the thousands', () => {
    expect(formatXp(101000)).toBe('101,000');
  });
});
