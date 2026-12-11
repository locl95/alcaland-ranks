import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceImage } from '@/games/wow/race-images.ts';

/** Blizzard's render of the face; without one, the race, then the class. */
export function CharacterPortrait({ character }: Readonly<{ character: ClassicCharacter }>) {
  const fallback =
    getRaceImage(character.race, character.gender) ??
    CLASS_IMAGES[getClassImageKey(character.characterClass)];

  return (
    <img
      src={character.avatar ?? fallback}
      alt=""
      onError={(e) => (e.currentTarget.src = fallback)}
    />
  );
}
