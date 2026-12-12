import { CLASS_COLORS, getClassSlug } from '@/games/wow/class-colors.ts';
import { WowProfile } from '@/games/wow/retail/api/wow-types.ts';
import { getScoreClass } from '@/games/wow/retail/utils.ts';
import '@/games/wow/retail/components/view-detail/character-ladder/ladder-row.css';
import './edit-member.css';

const DARK_CLASSES = new Set(['warrior', 'death-knight', 'warlock', 'demon-hunter']);

/** A character in the edit dialog: enough to decide whether they stay. */
export function EditMember({ character }: Readonly<{ character: WowProfile }>) {
  const { name, realm, region, spec, score } = character;
  const classSlug = getClassSlug(character.class);

  return (
    <>
      <div className="wow-edit-member">
        <div className="wow-edit-member-top">
          <span className="wow-edit-member-name">{name}</span>
          {character.class && (
            <span
              className={`wow-edit-member-class${
                DARK_CLASSES.has(classSlug) ? ' wow-edit-member-class--on-dark' : ''
              }`}
              style={{ background: CLASS_COLORS[classSlug] }}
            >
              {character.class}
            </span>
          )}
        </div>
        <div className="wow-edit-member-meta">
          <span className={`ladder-region-badge ${region}`}>
            {region === 'us' ? 'NA' : region.toUpperCase()}
          </span>
          <span className="wow-edit-member-place">
            {spec && `${spec} · `}
            <span className="wow-edit-member-realm">{realm}</span>
          </span>
        </div>
      </div>
      {score !== null && (
        <span className={`wow-edit-member-score num ${getScoreClass(score)}`}>
          {score.toLocaleString()}
        </span>
      )}
    </>
  );
}
