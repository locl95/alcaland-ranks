// What Blizzard says of a character in both Classic-era games (Classic and Forever).

export interface WowAppearance {
  raceId: number;
  customizations: WowCustomization[];
  items: WowAppearanceItem[];
}

export interface WowCustomization {
  optionId: number;
  choiceId: number;
}

export interface WowAppearanceItem {
  itemId: number;
  /** Blizzard's slot type: "SHOULDER", "MAIN_HAND"… */
  slot: string;
}

/** An equipped item, as Blizzard displays it: most fields are ready-made English text. */
export interface WowItem {
  id: number;
  /** "Head", "Ring 1", "Main Hand"… */
  slot: string;
  /** "Poor", "Common", "Uncommon", "Rare", "Epic", "Legendary". */
  quality: string;
  name: string;
  level: number;
  binding: string | null;
  /** 0 when there is no requirement. */
  requiredLevel: number;
  itemSubclass: string;
  armor: string | null;
  stats: string[];
  spells: string[];
  sellPrice: WowPrice | null;
  durability: string | null;
  weaponStats: WowWeaponStats | null;
  icon: string | null;
  enchantments: string[];
}

export interface WowPrice {
  header: string;
  gold: string;
  silver: string;
  copper: string;
}

export interface WowWeaponStats {
  damage: string;
  dps: string;
  attackSpeed: string;
}

/** The character pane's numbers, as the game computes them. Percentages are unrounded. */
export interface WowStats {
  health: number;
  /** Rage, Mana or Energy, by class. */
  resource: { type: string; value: number };
  strength: number;
  agility: number;
  intellect: number;
  stamina: number;
  spirit: number;
  attackPower: number;
  mainHandStats: WowWeaponDamage;
  /** Filled in even with nothing in the off hand: it is then an unarmed swing. */
  offHandStats: WowWeaponDamage;
  meleeCrit: number;
  rangedCrit: number;
  spellCrit: number;
  spellPower: number;
  spellPenetration: number;
  manaRegen: number;
  manaRegenCombat: number;
  armor: number;
  defense: number;
  dodge: number;
  parry: number;
  block: number;
  resistances: WowResistances;
}

export interface WowWeaponDamage {
  minDamage: number;
  maxDamage: number;
  speed: number;
  dps: number;
}

export interface WowResistances {
  fire: number;
  nature: number;
  shadow: number;
  arcane: number;
  frost?: number | null;
  holy?: number | null;
}
