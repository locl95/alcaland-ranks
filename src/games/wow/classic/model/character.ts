import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { toRealmSlug } from '@/games/wow/classic/constants/realms.ts';

/** A WoW Classic character is named by name + realm, within a region. */
export interface CharacterRef {
  name: string;
  /** A slug. */
  realm: string;
  region: string;
  alias?: string | null;
  /**
   * Set on characters already in a ladder. The backend finds them by it: a dead Hardcore character
   * may be gone from Blizzard, and asking for it by name would drop it from the ladder.
   */
  blizzardId?: number;
}

/** The character a row of /data stands for. */
export const fromData = ({ id, name, realm, region, alias }: ClassicCharacter): CharacterRef => ({
  name,
  realm: toRealmSlug(realm, region),
  region,
  alias,
  blizzardId: id,
});

/** The character a form row stands for. */
export const toCharacterRef = ({ name, realm, region }: CharacterRef): CharacterRef => ({
  name,
  realm,
  region,
});

export const isCompleteCharacter = ({ name, realm }: CharacterRef): boolean =>
  !!name.trim() && !!realm;

export const characterKey = ({ name, realm, region }: CharacterRef): string =>
  `${name.trim().toLowerCase()}|${realm}|${region.toLowerCase()}`;

export const formatCharacterName = ({ name }: CharacterRef): string => name.trim();

export const NOT_FOUND_HINT = 'Check the name, realm and region.';
