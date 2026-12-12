import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { LEFT_SLOTS, RIGHT_SLOTS } from '@/games/wow/constants/equipment-slots.ts';
import { ItemSlot } from '@/games/wow/components/character-panel/item-slot.tsx';
import { itemsBySlot } from '@/games/wow/model/item.ts';
import './item-strip.css';

const STRIP = [...LEFT_SLOTS, 'Main Hand', 'Off Hand', ...RIGHT_SLOTS, 'Ranged'];

/** A character's gear as a run of icons, with no model. */
export function ItemStrip({ character }: Readonly<{ character: ClassicCharacter }>) {
  const bySlot = itemsBySlot(character.items);

  return (
    <section className="item-strip" aria-label={`Equipment of ${character.name}`}>
      {STRIP.map((slot) => (
        <ItemSlot key={slot} slot={slot} item={bySlot.get(slot)} />
      ))}
    </section>
  );
}
