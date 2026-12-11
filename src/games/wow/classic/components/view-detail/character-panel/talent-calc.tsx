import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { wowheadTalentCalc } from '@/games/wow/classic/model/talents.ts';
import './talent-calc.css';

interface TalentCalcProps {
  character: ClassicCharacter;
  /** Shorter, for the comparison. */
  small?: boolean;
}

/** The character's talent trees, in Wowhead's calculator. */
export function TalentCalc({ character, small = false }: Readonly<TalentCalcProps>) {
  const { name, characterClass, specializations } = character;
  const calc = wowheadTalentCalc(characterClass, specializations.specializations);

  return (
    <section
      className={`talent-calc${small ? ' talent-calc--small' : ''}`}
      aria-label={`Talents of ${name}`}
    >
      {calc ? (
        <iframe src={calc} title={`Talents of ${name} on Wowhead`} />
      ) : (
        <p>These talents can't be shown on Wowhead yet.</p>
      )}
    </section>
  );
}
