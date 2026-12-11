import { GameTooltip } from '@/games/wow/components/character-panel/game-tooltip.tsx';
import ssf from '@/games/wow/classic/assets/ssf.jpg';
import rip from '@/games/wow/classic/assets/rip.svg';
import './character-marks.css';

interface CharacterMarksProps {
  isSelfFound: boolean;
  isDead: boolean;
}

/** The marks of a Hardcore run: playing Self-Found, and the tombstone of who has died. */
export function CharacterMarks({ isSelfFound, isDead }: Readonly<CharacterMarksProps>) {
  return (
    // A tap on a mark shows its tooltip, not the row's details.
    <div className="character-marks" onClick={(e) => e.stopPropagation()}>
      {isSelfFound && (
        <GameTooltip
          label="Self-Found Adventurer"
          className="character-mark"
          content={
            <>
              <p className="character-marks-title">Self-Found Adventurer</p>
              <p>Unable to trade, use the auction house, or send and receive most mail</p>
            </>
          }
        >
          <img src={ssf} alt="" />
        </GameTooltip>
      )}
      {isDead && <img className="character-mark" src={rip} alt="Dead" title="Dead" />}
    </div>
  );
}
