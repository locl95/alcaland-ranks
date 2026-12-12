import { createContext, useContext } from 'react';
import wowIcon from '@/assets/game-icons/wow.png';
import lolIcon from '@/assets/game-icons/lol.svg';

export type GameSlug = 'wow' | 'lol' | 'wow-forever' | 'wow-classic';

/**
 * Every game, keyed by slug so a slug without an entry fails to compile. `query` is how the
 * backend names the game in query params (`?game=`). `icon` is a single-colour glyph the
 * switcher paints in `color`, so its own colour does not matter; a Warcraft game's label
 * leaves "World of Warcraft" to it. Order is the switcher's order.
 */
const GAME_INFO: Record<GameSlug, { label: string; query: string; icon: string; color: string }> = {
  // The void of Midnight's logo.
  wow: { label: 'Retail', query: 'wow', icon: wowIcon, color: '#8b7bff' },
  // The blue of Forever's emblem.
  'wow-forever': { label: 'Forever', query: 'wow_forever', icon: wowIcon, color: '#2fa8e0' },
  // The gold of Warcraft's titles.
  'wow-classic': { label: 'Classic', query: 'wow_classic', icon: wowIcon, color: '#f5b73d' },
  // Riot's Hextech teal: its gold would be taken for Classic's.
  lol: { label: 'League of Legends', query: 'lol', icon: lolIcon, color: '#0ac8b9' },
};

export const GAMES = (Object.keys(GAME_INFO) as GameSlug[]).map((slug) => ({
  slug,
  label: GAME_INFO[slug].label,
  icon: GAME_INFO[slug].icon,
  color: GAME_INFO[slug].color,
}));

export const gameQuery = (slug: GameSlug): string => GAME_INFO[slug].query;

export const GameContext = createContext<GameSlug | null>(null);

export function useGame(): GameSlug {
  const game = useContext(GameContext);
  if (game === null) throw new Error('useGame must be used inside a GameLayout route');
  return game;
}
