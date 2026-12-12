import { X } from 'lucide-react';
import './clear-filters.css';

/** Takes out every icon picked in a ladder's filters at once. */
export function ClearFilters({ onClear }: Readonly<{ onClear: () => void }>) {
  return (
    <button
      type="button"
      className="clear-filters"
      aria-label="Clear filters"
      title="Clear filters"
      onClick={onClear}
    >
      <X aria-hidden={true} />
    </button>
  );
}
