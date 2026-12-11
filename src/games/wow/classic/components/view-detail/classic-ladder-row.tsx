import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceImage } from '@/games/wow/race-images.ts';
import { LadderEntry } from '@/games/wow/classic/model/ladder.ts';
import { CharacterMarks } from './character-marks.tsx';
import { LevelCell } from './level-cell.tsx';
import { CharacterPanel } from './character-panel/character-panel.tsx';

const formatLastLogin = (lastLogin: string) =>
  new Date(lastLogin).toLocaleString('en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

export function ClassicLadderRow({ entry }: Readonly<{ entry: LadderEntry }>) {
  const { character, standingChange, levelGain } = entry;
  const classIcon = CLASS_IMAGES[getClassImageKey(character.characterClass)];
  const raceImage = getRaceImage(character.race, character.gender);
  // Blizzard's render of the face; without one, the race, then the class.
  const portraitFallback = raceImage ?? classIcon;
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const avatar = (
    <img
      src={character.avatar ?? portraitFallback}
      alt=""
      onError={(e) => (e.currentTarget.src = portraitFallback)}
    />
  );
  const icons = (
    <div className="classic-icons">
      <img src={classIcon} alt={character.characterClass} title={character.characterClass} />
      {raceImage && <img src={raceImage} alt={character.race} title={character.race} />}
    </div>
  );

  return (
    <>
      {/* Clicking anywhere on the row opens it; the chevron is its button for the keyboard. */}
      <tr
        className={`classic-row classic-row--${character.faction === 'Horde' ? 'horde' : 'alliance'}`}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <td className="classic-cell-avatar">{avatar}</td>
        <td className="classic-cell-character">
          <div className="classic-character">
            <div className="classic-character-who">
              <div className="classic-character-names">
                <span className="classic-character-name">{character.name}</span>
                {standingChange !== null && standingChange !== 0 && (
                  <span
                    className={`classic-gain${standingChange < 0 ? ' classic-gain--down' : ''}`}
                    title="Places moved since the last snapshot"
                  >
                    {standingChange > 0 ? `↑ ${standingChange}` : `↓ ${-standingChange}`}
                  </span>
                )}
                {character.alias && (
                  <span className="classic-character-alias">{character.alias}</span>
                )}
                {character.guild && <span>&lt;{character.guild}&gt;</span>}
              </div>
              <span>
                ({character.region.toUpperCase()}) {character.realm}
              </span>
            </div>
            <CharacterMarks isSelfFound={character.isSelfFound} isDead={character.isDead} />
            <div className="classic-last-login">
              <span>Last logged in</span>
              <time dateTime={character.lastLogin}>{formatLastLogin(character.lastLogin)}</time>
            </div>
          </div>
        </td>
        <td className="classic-cell-class">{icons}</td>
        <LevelCell
          level={character.level}
          experience={character.experience}
          levelGain={levelGain}
        />
        <td className="classic-cell-chevron">
          <button
            type="button"
            aria-label={`Details of ${character.name}`}
            aria-expanded={open}
            aria-controls={panelId}
          >
            <ChevronDown aria-hidden={true} />
          </button>
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={5} className="classic-cell-panel">
            {/* What a phone has no columns for. */}
            <div className="classic-panel-identity">
              {avatar}
              {icons}
            </div>
            <CharacterPanel id={panelId} entry={entry} />
          </td>
        </tr>
      )}
    </>
  );
}
