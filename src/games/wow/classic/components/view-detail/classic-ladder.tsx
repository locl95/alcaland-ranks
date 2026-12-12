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
import { LadderToolbar } from '@/games/wow/components/ladder-toolbar.tsx';
import { IconFilter } from '@/games/wow/components/icon-filter.tsx';
import { usePicks } from '@/games/wow/hooks/usePicks.ts';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceFilterImage } from '@/games/wow/race-images.ts';
import { VANILLA_CLASSES } from '@/games/wow/classic/constants/classes.ts';
import { passesPicks } from '@/features/views/model/picks.ts';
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
  const raceOptions = useMemo(
    () => [...new Set(characters.map((c) => c.race))].sort((a, b) => a.localeCompare(b)),
    [characters],
  );
  const [races, setRaces] = usePicks(raceOptions);
  const isFiltered = classes.length > 0 || races.length > 0;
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
              passesPicks(classes, character.characterClass) &&
              passesPicks(races, character.race) &&
              (matchesName(character.name, search) || matchesName(character.alias ?? '', search)),
          ),
        sort,
      ),
    [entries, classes, races, search, sort],
  );
  // A pending character has no class or race yet, so it can only match an unfiltered ladder.
  const visiblePending = isFiltered
    ? []
    : pending.filter(({ entity }) => matchesName(formatCharacterName(entity), search));
  // Sized by the whole ladder, so the options hold still while the filters narrow it.
  const pageSize = usePageSize(entries.length);
  const { pageItems, pagination } = useEntityPage(visibleEntries, pageSize.rowsPerPage);

  const filterBy =
    <T,>(set: (value: T) => void) =>
    (value: T) => {
      set(value);
      pagination.goFirst();
    };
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
      <LadderToolbar
        search={<LadderSearch value={search} onChange={filterBy(setSearch)} />}
        onClear={
          isFiltered
            ? () => {
                filterBy(setClasses)([]);
                filterBy(setRaces)([]);
              }
            : null
        }
      >
        <IconFilter
          label="Class"
          options={VANILLA_CLASSES}
          iconOf={(c) => CLASS_IMAGES[getClassImageKey(c)]}
          picked={classes}
          onChange={filterBy(setClasses)}
        />
        <IconFilter
          label="Race"
          options={raceOptions}
          iconOf={getRaceFilterImage}
          picked={races}
          onChange={filterBy(setRaces)}
        />
      </LadderToolbar>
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
