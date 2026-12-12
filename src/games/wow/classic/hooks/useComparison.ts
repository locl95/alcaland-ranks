import { useState } from 'react';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';

/** Picking two characters of the ladder, and comparing them. */
export function useComparison(characters: ClassicCharacter[]) {
  // Null when not picking.
  const [pickedIds, setPickedIds] = useState<number[] | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  // Looked up every time: a sync may have brought them up to date, or taken one away.
  const picked = (pickedIds ?? []).flatMap((id) => characters.filter((c) => c.id === id));
  const ids = picked.map((c) => c.id);
  const pair: [ClassicCharacter, ClassicCharacter] | null =
    picked.length === 2 ? [picked[0], picked[1]] : null;

  return {
    isPicking: pickedIds !== null,
    isPicked: (id: number) => ids.includes(id),
    /** The two picked, once there are two. */
    pair,
    isOpen: isOpen && pair !== null,
    start: () => setPickedIds([]),
    toggle: (id: number) => {
      setIsOpen(false);
      if (ids.includes(id)) setPickedIds(ids.filter((other) => other !== id));
      else if (ids.length < 2) setPickedIds([...ids, id]);
    },
    open: () => setIsOpen(true),
    stop: () => {
      setIsOpen(false);
      setPickedIds(null);
    },
  };
}

export type Comparison = ReturnType<typeof useComparison>;
