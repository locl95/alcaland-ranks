import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceImage } from '@/games/wow/race-images.ts';
import './character-icons.css';

/** A character's class and race, side by side. */
export function CharacterIcons({ character }: Readonly<{ character: ClassicCharacter }>) {
  const { characterClass, race, gender } = character;
  const raceImage = getRaceImage(race, gender);

  return (
    <div className="classic-icons">
      <img
        src={CLASS_IMAGES[getClassImageKey(characterClass)]}
        alt={characterClass}
        title={characterClass}
      />
      {raceImage && <img src={raceImage} alt={race} title={race} />}
    </div>
  );
}
