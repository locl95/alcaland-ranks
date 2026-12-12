import { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { GAMES, useGame } from '@/shared/game/game.ts';
import { GameIcon } from './game-icon.tsx';
import './game-switcher.css';

/** Every game side by side, with the one you are in marked in its colour. */
export function GameSwitcher() {
  const currentGame = useGame();

  return (
    <nav className="game-switcher" aria-label="Games">
      {GAMES.map(({ slug, label, icon, color }) => (
        <Link
          key={slug}
          to={`/${slug}`}
          className="game-switcher-item"
          aria-current={slug === currentGame ? 'page' : undefined}
          style={{ '--game-color': color } as CSSProperties}
        >
          <GameIcon src={icon} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
