import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { compareStats } from '@/games/wow/classic/model/compare.ts';
import { PanelCard } from '../character-panel/panel-card.tsx';
import { TalentCalc } from '../character-panel/talent-calc.tsx';
import { CharacterIcons } from '../character-icons.tsx';
import { CharacterPortrait } from '../character-portrait.tsx';
import { ItemStrip } from './item-strip.tsx';
import './compare-characters.css';

interface CompareCharactersProps {
  characters: [ClassicCharacter, ClassicCharacter];
  onClose: () => void;
}

/** Two characters of the ladder side by side: who they are, their stats between, gear and talents. */
export function CompareCharacters({ characters, onClose }: Readonly<CompareCharactersProps>) {
  return (
    <div className="compare">
      <PanelCard
        title="Character Comparison"
        aside={
          <button type="button" className="compare-close" onClick={onClose}>
            Close
          </button>
        }
      >
        <div className="compare-layout">
          {characters.map((character) => (
            <div key={character.id} className="compare-character">
              <h4 className="compare-name">{character.name}</h4>
              {character.alias && (
                <span className="classic-character-alias">{character.alias}</span>
              )}
              <div className="compare-identity">
                <CharacterPortrait character={character} />
                <CharacterIcons character={character} />
              </div>
              <ItemStrip character={character} />
              <TalentCalc character={character} small />
            </div>
          ))}
          <div className="compare-stats">
            {compareStats(...characters).map((group) => (
              <table key={group[0].label} className="compare-stats-group">
                <tbody>
                  {group.map(({ label, values, winner }) => (
                    <tr key={label}>
                      <td className={resultClass(winner, 0)}>{values[0]}</td>
                      <th scope="row">{label}</th>
                      <td className={resultClass(winner, 1)}>{values[1]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ))}
          </div>
        </div>
      </PanelCard>
    </div>
  );
}

const resultClass = (winner: 0 | 1 | null, side: 0 | 1) => {
  if (winner === null) return undefined;
  return winner === side ? 'compare-more' : 'compare-less';
};
