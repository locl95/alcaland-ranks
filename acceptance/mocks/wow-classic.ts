import { ClassicMode } from '@/features/views/api/view-types';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types';

export const classicCharacter = (
  name: string,
  level: number,
  overrides: Partial<ClassicCharacter> = {},
): ClassicCharacter => ({
  type: 'wow_classic',
  id: level,
  name,
  realm: "Nek'Rosh",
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
  guild: 'Olympus',
  experience: 1000,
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

/** A character as the app sends them to create or edit a ladder. */
export interface ClassicEntity {
  type: 'wow';
  name: string;
  realm: string;
  region: string;
  mode: ClassicMode;
  alias?: string | null;
  blizzardId?: number;
}

/** An item as /views/{id}/data sends it. No icon, so the tests make no calls to Blizzard. */
export const LIONHEART_HELM = {
  id: 12640,
  slot: 'Head',
  quality: 'Epic',
  name: 'Lionheart Helm',
  level: 61,
  binding: 'Binds when equipped',
  requiredLevel: 56,
  itemSubclass: 'Plate',
  armor: '565 Armor',
  stats: ['+18 Strength'],
  spells: ['Equip: Improves your chance to get a critical strike by 2%.'],
  sellPrice: { header: 'Sell Price:', gold: '3', silver: '47', copper: '72' },
  durability: 'Durability 100 / 100',
  weaponStats: null,
  icon: null,
  enchantments: [],
};
