import { formatXp, levelProgress } from '@/games/wow/model/experience.ts';
import './level-cell.css';

interface LevelCellProps {
  level: number;
  experience: number;
  levelGain: number;
}

export function LevelCell({ level, experience, levelGain }: Readonly<LevelCellProps>) {
  const progress = levelProgress(level, experience);

  return (
    <td className="level-cell">
      <div className="level-cell-level">
        Level {level}
        {levelGain > 0 && (
          <span className="classic-gain" title="Levels gained since the last snapshot">
            +{levelGain}
          </span>
        )}
      </div>
      {progress && (
        <>
          <div className="level-cell-xp">
            {formatXp(progress.experience)} / {formatXp(progress.required)} XP
          </div>
          <div className="level-cell-track">
            <div className="level-cell-fill" style={{ width: `${progress.fraction * 100}%` }} />
          </div>
        </>
      )}
    </td>
  );
}
