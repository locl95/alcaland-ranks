import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import { formatCharacterName } from '@/games/wow/forever/model/character.ts';
import {
  StatGroup,
  hasOffHandWeapon,
  resistanceLines,
  statGroups,
} from '@/games/wow/forever/model/stats.ts';
import './character-stats.css';

/** The game's character pane numbers, in groups side by side. */
export function CharacterStats({ character }: Readonly<{ character: ForeverCharacter }>) {
  const { stats, items } = character;
  const groups: StatGroup[] = stats
    ? [
        ...statGroups(stats, hasOffHandWeapon(items)),
        { title: 'Resistances', lines: resistanceLines(stats) },
      ]
    : [];

  return (
    <section className="character-stats" aria-label={`Stats of ${formatCharacterName(character)}`}>
      {!stats && <p className="character-panel-missing">Stats haven't synced yet.</p>}
      {groups.map((group) => (
        <div key={group.title} className={`stat-group stat-group--${group.title.toLowerCase()}`}>
          <h4 className="stat-group-title">{group.title}</h4>
          <dl>
            {group.lines.map((line) => (
              <div key={line.label} className="stat-line">
                <dt>{line.label}</dt>
                <dd className="num">{line.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}
