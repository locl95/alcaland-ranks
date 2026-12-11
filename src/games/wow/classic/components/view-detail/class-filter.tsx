import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import './class-filter.css';

const VANILLA_CLASSES = [
  'Warrior',
  'Paladin',
  'Hunter',
  'Rogue',
  'Priest',
  'Shaman',
  'Mage',
  'Warlock',
  'Druid',
];

interface ClassFilterProps {
  /** The classes shown; none picked shows them all. */
  picked: string[];
  onChange: (picked: string[]) => void;
}

/** o7gg's row of class icons: grey until picked, and several can be. */
export function ClassFilter({ picked, onChange }: Readonly<ClassFilterProps>) {
  const toggle = (name: string) =>
    onChange(picked.includes(name) ? picked.filter((c) => c !== name) : [...picked, name]);

  return (
    <div className="class-filter" role="group" aria-label="Class">
      {VANILLA_CLASSES.map((name) => (
        <button
          key={name}
          type="button"
          className="class-filter-btn"
          aria-pressed={picked.includes(name)}
          title={name}
          onClick={() => toggle(name)}
        >
          <img src={CLASS_IMAGES[getClassImageKey(name)]} alt={name} />
        </button>
      ))}
    </div>
  );
}
