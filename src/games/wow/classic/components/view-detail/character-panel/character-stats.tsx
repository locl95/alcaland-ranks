import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { hasOffHandWeapon, resistanceLines, statGroups } from '@/games/wow/model/stats.ts';
import stats from '@/games/wow/classic/assets/stats/stats.png';
import sword from '@/games/wow/classic/assets/stats/sword.png';
import shield from '@/games/wow/classic/assets/stats/shield.png';
import heart from '@/games/wow/classic/assets/stats/heart.png';
import fire from '@/games/wow/classic/assets/stats/fire.png';
import './character-stats.css';

const GROUP_ICONS: Record<string, string> = {
  Core: stats,
  Offensive: sword,
  Defensive: shield,
  Resources: heart,
  Resistances: fire,
};

/** The game's character pane numbers, a column per group. */
export function CharacterStats({ character }: Readonly<{ character: ClassicCharacter }>) {
  const groups = [
    ...statGroups(character.stats, hasOffHandWeapon(character.items)),
    { title: 'Resistances', lines: resistanceLines(character.stats) },
  ];

  return (
    <section className="classic-stats" aria-label={`Stats of ${character.name}`}>
      {groups.map(({ title, lines }) => (
        <div key={title}>
          <h4 className="classic-stats-title">
            <img src={GROUP_ICONS[title]} alt="" />
            {title}
          </h4>
          <dl>
            {lines.map(({ label, value }) => (
              <div key={label} className="classic-stats-line">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </section>
  );
}
