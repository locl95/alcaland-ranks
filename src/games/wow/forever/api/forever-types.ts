import { WowAppearance, WowItem, WowStats } from '@/games/wow/api/character-types.ts';

/** A row of /views/{id}/data for WoW Forever. `id` is Blizzard's, not the entity's. */
export interface ForeverCharacter {
  type: 'wow_forever';
  id: number;
  name: string;
  surname: string;
  region: string;
  level: number;
  averageItemLevel: number;
  equippedItemLevel: number;
  characterClass: string;
  race: string;
  gender: string;
  faction: string;
  guild: string | null;
  experience: number;
  ruleset: string;
  lastLogin: string;
  alias: string | null;
  // The four below are missing when Blizzard could not be asked and nothing was cached.
  /** Only what is equipped: an empty slot is simply missing. */
  items?: WowItem[] | null;
  /** One tree per specialization, with the talents trained in it. */
  talents?: WowTalentTree[] | null;
  stats?: WowStats | null;
  /** Blizzard's render of the character's face. */
  avatar?: string | null;
  /** Missing on characters synced before the backend sent it. */
  pvp?: WowPvp | null;
  /** Missing on characters synced before the backend sent it. */
  professions?: WowProfessions | null;
  /** What the 3D model is built from. Missing on characters synced before the backend sent it. */
  appearance?: WowAppearance | null;
}

export interface WowProfessions {
  /** Mining, Blacksmithing… */
  primaries: WowProfession[];
  /** Cooking, Fishing, First Aid. */
  secondaries: WowProfession[];
}

export interface WowProfession {
  id: number;
  name: string;
  skillPoints: number;
  /** The cap of the rank trained so far, not of the profession. */
  maxSkillPoints: number;
  icon: string | null;
}

export interface WowPvp {
  honorableKills: number;
  /** 0 to 14. It stays 0 until enough honorable kills earn rank 1. */
  rank: number;
}

export interface WowTalentTree {
  /** The specialization: "Enhancement", "Feral Combat"… */
  name: string;
  points: number;
  talents: WowTalent[];
}

export interface WowTalent {
  name: string;
  spellId: number;
  /** Points spent in this talent. Its maximum is not sent. */
  rank: number;
  description: string;
  icon: string | null;
}
