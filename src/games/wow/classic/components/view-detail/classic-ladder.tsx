import { useMemo, useState } from 'react';
import { useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { usePageSize } from '@/features/views/hooks/usePageSize.ts';
import { Pager } from '@/features/views/components/shared/pager.tsx';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import {
  DEFAULT_SORT,
  LadderSort,
  buildLadder,
  sortLadder,
  toggleSort,
} from '@/games/wow/classic/model/ladder.ts';
import { matchesName } from '@/games/wow/name-search.ts';
import { LadderSearch } from '@/games/wow/components/ladder-search.tsx';
import { LadderNoResults } from '@/games/wow/components/ladder-no-results.tsx';
import { ClassFilter } from './class-filter.tsx';
import { ClassicLadderRow } from './classic-ladder-row.tsx';
import { SortColumn } from './sort-column.tsx';
import './classic-ladder.css';

interface ClassicLadderProps {
  characters: ClassicCharacter[];
  cachedCharacters: ClassicCharacter[];
}

export function ClassicLadder({ characters, cachedCharacters }: Readonly<ClassicLadderProps>) {
  const entries = useMemo(
    () => buildLadder(characters, cachedCharacters),
    [characters, cachedCharacters],
  );
  const [search, setSearch] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [sort, setSort] = useState<LadderSort>(DEFAULT_SORT);
  const visibleEntries = useMemo(
    () =>
      sortLadder(
        entries
          .map((entry, index) => ({ entry, position: index + 1 }))
          .filter(
            ({ entry: { character } }) =>
              (classes.length === 0 || classes.includes(character.characterClass)) &&
              (matchesName(character.name, search) || matchesName(character.alias ?? '', search)),
          ),
        sort,
      ),
    [entries, classes, search, sort],
  );
  // Sized by the whole ladder, so the options hold still while the filters narrow it.
  const pageSize = usePageSize(entries.length);
  const { pageItems, pagination } = useEntityPage(visibleEntries, pageSize.rowsPerPage);

  const sortBy = (key: LadderSort['key']) => {
    setSort((s) => toggleSort(s, key));
    pagination.goFirst();
  };

  return (
    <section className="classic-ladder" aria-label="Ladder">
      <div className="classic-ladder-filters">
        <LadderSearch
          value={search}
          onChange={(value) => {
            setSearch(value);
            pagination.goFirst();
          }}
        />
        <ClassFilter
          picked={classes}
          onChange={(picked) => {
            setClasses(picked);
            pagination.goFirst();
          }}
        />
      </div>
      <table className="classic-table">
        <thead>
          <tr>
            <td className="classic-cell-avatar" />
            <SortColumn
              label="last login"
              sortKey="lastLogin"
              sort={sort}
              onSort={sortBy}
              className="classic-head-character"
            />
            <SortColumn
              label="class"
              sortKey="class"
              sort={sort}
              onSort={sortBy}
              className="classic-cell-class"
            />
            <SortColumn label="level" sortKey="level" sort={sort} onSort={sortBy} />
            <td />
          </tr>
        </thead>
        <tbody>
          {pageItems.map(({ entry }) => (
            <ClassicLadderRow key={entry.character.id} entry={entry} />
          ))}
        </tbody>
      </table>
      {visibleEntries.length === 0 && <LadderNoResults />}
      <Pager label="Ladder pages" pagination={pagination} pageSize={pageSize} />
    </section>
  );
}
