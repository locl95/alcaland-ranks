import { CSSProperties } from 'react';
import { Link, useMatch } from 'react-router-dom';
import { GAMES, useGame } from '@/shared/game/game.ts';
import { GameIcon } from './game-icon.tsx';
import './game-switcher.css';

/**
 * Every game side by side, over every page of a game, with the one you are in marked in its
 * colour. In a ladder it gives its room on a phone to the ladder: only that one is named.
 */
export function GameSwitcher() {
  const currentGame = useGame();
  const inLadder = useMatch(`/${currentGame}/:viewId`) !== null;

  return (
    <nav
      className={`game-switcher${inLadder ? ' game-switcher--in-ladder' : ''}`}
      aria-label="Games"
    >
      {GAMES.map(({ slug, label, icon, color }) => (
        <Link
          key={slug}
          to={`/${slug}`}
          className="game-switcher-item"
          aria-current={slug === currentGame}
          style={{ '--game-color': color } as CSSProperties}
        >
          <GameIcon src={icon} />
          <span className="game-switcher-name">{label}</span>
        </Link>
      ))}
    </nav>
  );
}
