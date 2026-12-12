import { ReactNode } from 'react';
import { ClearFilters } from '@/features/views/components/shared/clear-filters.tsx';
import './ladder-toolbar.css';

interface LadderToolbarProps {
  /** The icon filters. */
  children: ReactNode;
  search: ReactNode;
  /** Takes out what the icon filters have picked; null when there is nothing to take out. */
  onClear: (() => void) | null;
}

/** The bar above a Warcraft ladder's columns that holds its search and filters. */
export function LadderToolbar({ children, search, onClear }: Readonly<LadderToolbarProps>) {
  return (
    <div className="ladder-toolbar">
      {children}
      {(search || onClear) && (
        <div className="ladder-toolbar-end">
          {onClear && <ClearFilters onClear={onClear} />}
          {search}
        </div>
      )}
    </div>
  );
}
