import { ClassicMode } from '@/features/views/api/view-types.ts';
import { VANILLA_MODES } from '@/games/wow/classic/constants/modes.ts';
import '@/games/wow/components/create-mode-toggle.css';

interface ClassicModeToggleProps {
  mode: ClassicMode;
  onSelect: (mode: ClassicMode) => void;
}

/** Which WoW Classic a new ladder follows. It can't be changed later. */
export function ClassicModeToggle({ mode, onSelect }: Readonly<ClassicModeToggleProps>) {
  return (
    <div className="create-mode-toggle" role="group" aria-label="Game mode">
      {VANILLA_MODES.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={`create-mode-btn${mode === value ? ' create-mode-btn--active' : ''}`}
          aria-pressed={mode === value}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
