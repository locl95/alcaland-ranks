import { useId, useState } from 'react';
import { CheckSquare, ChevronDown, Square } from 'lucide-react';
import { LadderEntry } from '@/games/wow/classic/model/ladder.ts';
import { CharacterIcons } from './character-icons.tsx';
import { CharacterMarks } from './character-marks.tsx';
import { CharacterPortrait } from './character-portrait.tsx';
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

interface ClassicLadderRowProps {
  entry: LadderEntry;
  /** While two characters are being picked to compare: whether this is one, and how to pick it. */
  selection: { selected: boolean; onToggle: () => void } | null;
}

export function ClassicLadderRow({ entry, selection }: Readonly<ClassicLadderRowProps>) {
  const { character, standingChange, levelGain } = entry;
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const color = selection?.selected
    ? 'selected'
    : character.faction === 'Horde'
      ? 'horde'
      : 'alliance';

  return (
    <>
      {/* Clicking anywhere on the row opens it; the chevron is its button for the keyboard. */}
      <tr
        className={`classic-row classic-row--${color}`}
        onClick={selection ? selection.onToggle : () => setOpen((wasOpen) => !wasOpen)}
      >
        <td className="classic-cell-avatar">
          <CharacterPortrait character={character} />
        </td>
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
        <td className="classic-cell-class">
          <CharacterIcons character={character} />
        </td>
        <LevelCell
          level={character.level}
          experience={character.experience}
          levelGain={levelGain}
        />
        <td className="classic-cell-chevron">
          {selection ? (
            <button
              type="button"
              aria-label={`Compare ${character.name}`}
              aria-pressed={selection.selected}
            >
              {selection.selected ? (
                <CheckSquare aria-hidden={true} />
              ) : (
                <Square aria-hidden={true} />
              )}
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Details of ${character.name}`}
              aria-expanded={open}
              aria-controls={panelId}
            >
              <ChevronDown aria-hidden={true} />
            </button>
          )}
        </td>
      </tr>
      {open && (
        <tr>
          <td colSpan={5} className="classic-cell-panel">
            {/* What a phone has no columns for. */}
            <div className="classic-panel-identity">
              <CharacterPortrait character={character} />
              <CharacterIcons character={character} />
            </div>
            <CharacterPanel id={panelId} entry={entry} />
          </td>
        </tr>
      )}
    </>
  );
}
