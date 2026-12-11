import { WowAppearance, WowItem, WowStats } from '@/games/wow/api/character-types.ts';

/** A row of /views/{id}/data for WoW Classic. `id` is Blizzard's, not the entity's. */
export interface ClassicCharacter {
  type: 'wow_classic';
  id: number;
  name: string;
  /** The realm's name ("Nek'Rosh"), not its slug. */
  realm: string;
  region: string;
  level: number;
  /** Only Hardcore characters die. */
  isDead: boolean;
  isSelfFound: boolean;
  averageItemLevel: number;
  equippedItemLevel: number;
  characterClass: string;
  race: string;
  gender: string;
  faction: string;
  guild: string | null;
  experience: number;
  /** Only what is equipped: an empty slot is simply missing. */
  items: WowItem[];
  stats: WowStats;
  specializations: ClassicSpecializations;
  lastLogin: string;
  /** Blizzard's render of the character's face. */
  avatar: string | null;
  alias: string | null;
  /** What the 3D model is built from. Missing on characters synced before the backend sent it. */
  appearance?: WowAppearance | null;
}

export interface ClassicSpecializations {
  specializations: ClassicSpecialization[];
}

export interface ClassicSpecialization {
  name: string;
  points: number;
  talents: ClassicTalent[];
}

export interface ClassicTalent {
  id: number;
  rank: number;
}
