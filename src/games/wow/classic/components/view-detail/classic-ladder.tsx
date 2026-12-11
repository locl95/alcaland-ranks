import { useMemo, useState } from 'react';
import { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { usePageSize } from '@/features/views/hooks/usePageSize.ts';
import { Pager } from '@/features/views/components/shared/pager.tsx';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/classic/model/character.ts';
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
import { CompareCharacters } from './compare/compare-characters.tsx';
import { ClassicPendingRow } from './classic-pending-row.tsx';
import { SortColumn } from './sort-column.tsx';
import './classic-ladder.css';

interface ClassicLadderProps {
  characters: ClassicCharacter[];
  cachedCharacters: ClassicCharacter[];
  pending: PendingEntity<CharacterRef>[];
}

export function ClassicLadder({
  characters,
  cachedCharacters,
  pending,
}: Readonly<ClassicLadderProps>) {
  const entries = useMemo(
    () => buildLadder(characters, cachedCharacters),
    [characters, cachedCharacters],
  );
  const [search, setSearch] = useState('');
  const [classes, setClasses] = useState<string[]>([]);
  const [sort, setSort] = useState<LadderSort>(DEFAULT_SORT);
  // The ids picked to compare; null when not picking. Both picked, `comparing` opens them.
  const [picked, setPicked] = useState<number[] | null>(null);
  const [comparing, setComparing] = useState(false);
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
  // A pending character has no class yet, so it can only match an unfiltered ladder.
  const visiblePending =
    classes.length > 0
      ? []
      : pending.filter(({ entity }) => matchesName(formatCharacterName(entity), search));
  // Sized by the whole ladder, so the options hold still while the filters narrow it.
  const pageSize = usePageSize(entries.length);
  const { pageItems, pagination } = useEntityPage(visibleEntries, pageSize.rowsPerPage);

  const sortBy = (key: LadderSort['key']) => {
    setSort((s) => toggleSort(s, key));
    pagination.goFirst();
  };

  const togglePicked = (id: number) =>
    setPicked((ids) => {
      if (!ids) return ids;
      if (ids.includes(id)) return ids.filter((other) => other !== id);
      return ids.length < 2 ? [...ids, id] : ids;
    });
  // Looked up every time: a sync may have brought them up to date, or taken one away.
  const [first, second] = (picked ?? []).flatMap((id) => characters.filter((c) => c.id === id));

  if (comparing && first && second) {
    return (
      <section className="classic-ladder" aria-label="Character comparison">
        <CompareCharacters
          characters={[first, second]}
          onClose={() => {
            setComparing(false);
            setPicked(null);
          }}
        />
      </section>
    );
  }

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
            <ClassicLadderRow
              key={entry.character.id}
              entry={entry}
              selection={
                picked && {
                  selected: picked.includes(entry.character.id),
                  onToggle: () => togglePicked(entry.character.id),
                }
              }
            />
          ))}
          {visiblePending.map(({ entity, status }) => (
            <ClassicPendingRow key={characterKey(entity)} character={entity} status={status} />
          ))}
        </tbody>
      </table>
      {visibleEntries.length === 0 && visiblePending.length === 0 && <LadderNoResults />}
      <Pager label="Ladder pages" pagination={pagination} pageSize={pageSize} />
      {characters.length > 1 && (
        <div className="classic-compare">
          <button
            type="button"
            onClick={() => {
              setPicked(picked ? null : []);
              setComparing(false);
            }}
          >
            {picked ? 'Cancel' : 'Compare Characters'}
          </button>
          {first && second && (
            <button type="button" className="classic-compare-go" onClick={() => setComparing(true)}>
              Compare
            </button>
          )}
        </div>
      )}
    </section>
  );
}
