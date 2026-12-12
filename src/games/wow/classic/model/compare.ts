import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { decimal, hasOffHandWeapon, percent, whole } from '@/games/wow/model/stats.ts';

export interface ComparedStat {
  label: string;
  values: [string, string];
  /** Which of the two has more: 0, 1, or null when they tie. */
  winner: 0 | 1 | null;
}

/** What of a character is compared. */
export type Comparable = Pick<ClassicCharacter, 'stats' | 'items'>;

type Reading = [label: string, value: string];

/** A character's stats in o7gg's order, a list per group. The same lines for everyone. */
const readings = ({ stats, items }: Comparable): Reading[][] => [
  [
    ['Strength', whole(stats.strength)],
    ['Agility', whole(stats.agility)],
    ['Intellect', whole(stats.intellect)],
    ['Stamina', whole(stats.stamina)],
    ['Spirit', whole(stats.spirit)],
  ],
  [
    ['Attack Power', whole(stats.attackPower)],
    ['Main Hand DPS', decimal(stats.mainHandStats.dps)],
    ['Off Hand DPS', decimal(hasOffHandWeapon(items) ? stats.offHandStats.dps : 0)],
    ['Spell Power', whole(stats.spellPower)],
    ['Spell Crit', percent(stats.spellCrit)],
    ['Melee Crit', percent(stats.meleeCrit)],
    ['Ranged Crit', percent(stats.rangedCrit)],
  ],
  [
    ['Defense', whole(stats.defense)],
    ['Armor', whole(stats.armor)],
    ['Dodge', percent(stats.dodge)],
    ['Parry', percent(stats.parry)],
  ],
  [
    ['Health', whole(stats.health)],
    [stats.resource.type, whole(stats.resource.value)],
    ['Mana Regen', whole(stats.manaRegen)],
  ],
  // All of them, though the backend may not send some: the two characters are compared line by line.
  [
    ['Arcane Resistance', whole(stats.resistances.arcane ?? 0)],
    ['Fire Resistance', whole(stats.resistances.fire ?? 0)],
    ['Nature Resistance', whole(stats.resistances.nature ?? 0)],
    ['Frost Resistance', whole(stats.resistances.frost ?? 0)],
    ['Shadow Resistance', whole(stats.resistances.shadow ?? 0)],
    ['Holy Resistance', whole(stats.resistances.holy ?? 0)],
  ],
];

/** Two characters' stats side by side. Rage against mana is named as both. */
export function compareStats(first: Comparable, second: Comparable): ComparedStat[][] {
  const others = readings(second);
  return readings(first).map((group, g) =>
    group.map(([label, a], i) => {
      const [otherLabel, b] = others[g][i];
      const difference = parseFloat(a) - parseFloat(b);
      return {
        label: label === otherLabel ? label : `${label} / ${otherLabel}`,
        values: [a, b],
        winner: difference === 0 ? null : difference > 0 ? 0 : 1,
      };
    }),
  );
}
