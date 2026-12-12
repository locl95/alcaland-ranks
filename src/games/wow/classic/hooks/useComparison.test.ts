import { act, renderHook } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { useComparison } from './useComparison.ts';

const character = (id: number) => ({ id }) as ClassicCharacter;
const [yolo, brakk, gond] = [character(1), character(2), character(3)];

describe('useComparison', () => {
  it('goes back to picking when a sync takes one of the two away', () => {
    const { result, rerender } = renderHook(({ ladder }) => useComparison(ladder), {
      initialProps: { ladder: [yolo, brakk, gond] },
    });
    act(() => result.current.start());
    act(() => result.current.toggle(1));
    act(() => result.current.toggle(2));
    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);

    rerender({ ladder: [yolo, gond] });
    expect(result.current.isOpen).toBe(false);

    // The one gone leaves its place free, and the new pair waits to be compared.
    act(() => result.current.toggle(3));
    expect(result.current.pair).toEqual([yolo, gond]);
    expect(result.current.isOpen).toBe(false);
  });
});
