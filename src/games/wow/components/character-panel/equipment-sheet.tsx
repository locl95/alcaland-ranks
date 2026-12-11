import { WowAppearance, WowItem } from '@/games/wow/api/character-types.ts';
import { LEFT_SLOTS, RIGHT_SLOTS, WEAPON_SLOTS } from '@/games/wow/constants/equipment-slots.ts';
import { itemsBySlot } from '@/games/wow/model/item.ts';
import { WowheadEnv } from '@/games/wow/wowhead-item.ts';
import { CharacterModel } from './character-model.tsx';
import { ItemSlot } from './item-slot.tsx';
import './equipment-sheet.css';

interface EquipmentSheetProps {
  /** The character's name, for screen readers. */
  name: string;
  gender: string;
  items: WowItem[];
  appearance: WowAppearance | null | undefined;
  env: WowheadEnv;
}

/** The character sheet: armour down both sides, the model between, weapons along the bottom. */
export function EquipmentSheet({
  name,
  gender,
  items,
  appearance,
  env,
}: Readonly<EquipmentSheetProps>) {
  const bySlot = itemsBySlot(items);
  const slotsOf = (slots: string[]) =>
    slots.map((slot) => <ItemSlot key={slot} slot={slot} item={bySlot.get(slot)} />);

  return (
    <section className="equipment-sheet" aria-label={`Equipment of ${name}`}>
      <div className="equipment-column equipment-column--left">{slotsOf(LEFT_SLOTS)}</div>
      {appearance && (
        <CharacterModel
          appearance={appearance}
          gender={gender}
          label={`3D model of ${name}`}
          env={env}
        />
      )}
      <div className="equipment-column equipment-column--right">{slotsOf(RIGHT_SLOTS)}</div>
      <div className="equipment-weapons">{slotsOf(WEAPON_SLOTS)}</div>
    </section>
  );
}
