import { ReactNode, useEffect, useRef } from 'react';
import './entity-rows-list.css';

interface EntityRowsListProps {
  /** One per entity being added, the last one empty for the next. */
  children: ReactNode[];
}

/** The rows of a create or edit dialog. Past five it scrolls, so the dialog stops growing. */
export function EntityRowsList({ children }: Readonly<EntityRowsListProps>) {
  const listRef = useRef<HTMLDivElement>(null);
  const previousCount = useRef(children.length);

  // Adding one opens an empty row at the end: keep it in sight.
  useEffect(() => {
    if (children.length > previousCount.current) {
      listRef.current?.lastElementChild?.scrollIntoView({ block: 'nearest' });
    }
    previousCount.current = children.length;
  }, [children.length]);

  return (
    <div className="entity-rows" ref={listRef}>
      {children}
    </div>
  );
}
