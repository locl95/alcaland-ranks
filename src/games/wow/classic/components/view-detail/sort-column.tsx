import { LadderSort } from '@/games/wow/classic/model/ladder.ts';
import './sort-column.css';

interface SortColumnProps {
  label: string;
  sortKey: LadderSort['key'];
  sort: LadderSort;
  onSort: (key: LadderSort['key']) => void;
  className?: string;
}

/** A column's header: just o7gg's arrow, dark on the column the ladder is sorted by. */
export function SortColumn({ label, sortKey, sort, onSort, className }: Readonly<SortColumnProps>) {
  const direction = sort.key === sortKey ? sort.direction : null;

  return (
    <th
      className={className}
      aria-sort={direction ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <button
        type="button"
        className="sort-column"
        data-active={direction !== null}
        aria-label={`Sort by ${label}`}
        title={`Sort by ${label}`}
        onClick={() => onSort(sortKey)}
      >
        {direction === 'asc' ? '⏶' : '⏷'}
      </button>
    </th>
  );
}
