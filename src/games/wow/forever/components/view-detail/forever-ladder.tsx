import { useMemo, useState } from 'react';
import { PendingEntity } from '@/features/views/hooks/useSaveEntities.ts';
import { useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { usePageSize } from '@/features/views/hooks/usePageSize.ts';
import { Pager } from '@/features/views/components/shared/pager.tsx';
import {
  CharacterRef,
  characterKey,
  formatCharacterName,
} from '@/games/wow/forever/model/character.ts';
import { ForeverCharacter } from '@/games/wow/forever/api/forever-types.ts';
import {
  DEFAULT_SORT,
  LadderSort,
  buildLadder,
  sortLadder,
} from '@/games/wow/forever/model/ladder.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { NameSearch } from '@/features/views/components/shared/name-search.tsx';
import { LadderToolbar } from '@/games/wow/components/ladder-toolbar.tsx';
import { LadderNoResults } from '@/games/wow/components/ladder-no-results.tsx';
import { CLASS_IMAGES, getClassImageKey } from '@/games/wow/class-images.ts';
import { getRaceFilterImage } from '@/games/wow/race-images.ts';
import { usePicks } from '@/games/wow/hooks/usePicks.ts';
import { passesPicks } from '@/features/views/model/picks.ts';
import { IconFilter } from '@/games/wow/components/icon-filter.tsx';
import { SortHeader } from '@/games/wow/components/sort-header.tsx';
import { nextSort } from '@/games/wow/column-sort.ts';
import { ForeverLadderRow } from './forever-ladder-row.tsx';
import { ForeverPendingRow } from './forever-pending-row.tsx';
import './forever-ladder.css';

const uniqueSorted = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b));

interface ForeverLadderProps {
  characters: ForeverCharacter[];
  cachedCharacters: ForeverCharacter[];
  pending: PendingEntity<CharacterRef>[];
}

export function ForeverLadder({
  characters,
  cachedCharacters,
  pending,
}: Readonly<ForeverLadderProps>) {
  const entries = useMemo(
    () => buildLadder(characters, cachedCharacters),
    [characters, cachedCharacters],
  );
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<LadderSort>(DEFAULT_SORT);
  // The options come from the ladder itself, so there is no list of classes or races to keep up.
  const classes = useMemo(
    () => uniqueSorted(characters.map((c) => c.characterClass)),
    [characters],
  );
  const races = useMemo(() => uniqueSorted(characters.map((c) => c.race)), [characters]);
  const [pickedClasses, setPickedClasses] = usePicks(classes);
  const [pickedRaces, setPickedRaces] = usePicks(races);
  const isFiltered = pickedClasses.length > 0 || pickedRaces.length > 0;
  // Each entry keeps its real standing, so a filtered or sorted row still shows its place in the ladder.
  const visibleEntries = useMemo(
    () =>
      sortLadder(
        entries
          .map((entry, index) => ({ entry, position: index + 1 }))
          .filter(
            ({ entry: { character } }) =>
              passesPicks(pickedClasses, character.characterClass) &&
              passesPicks(pickedRaces, character.race) &&
              matchesName(formatCharacterName(character), search),
          ),
        sort,
      ),
    [entries, pickedClasses, pickedRaces, search, sort],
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
    setSort((s) => nextSort(s, key));
    pagination.goFirst();
  };

  return (
    <section className="forever-ladder" aria-label="Ladder">
      <LadderToolbar
        search={
          <NameSearch label="Search character" value={search} onChange={filterBy(setSearch)} />
        }
        onClear={
          isFiltered
            ? () => {
                filterBy(setPickedClasses)([]);
                filterBy(setPickedRaces)([]);
              }
            : null
        }
      >
        <IconFilter
          label="Class"
          options={classes}
          iconOf={(c) => CLASS_IMAGES[getClassImageKey(c)]}
          picked={pickedClasses}
          onChange={filterBy(setPickedClasses)}
        />
        <IconFilter
          label="Race"
          options={races}
          iconOf={getRaceFilterImage}
          picked={pickedRaces}
          onChange={filterBy(setPickedRaces)}
        />
      </LadderToolbar>
      <div className="forever-ladder-cols">
        <span className="eyebrow">Character</span>
        <SortHeader
          label="iLvl"
          sortKey="ilvl"
          sort={sort}
          onSort={sortBy}
          className="forever-col-ilvl"
        />
        <SortHeader
          label="Level"
          sortKey="level"
          sort={sort}
          onSort={sortBy}
          className="forever-col-level"
        />
        <span className="forever-col-chevron" aria-hidden={true} />
      </div>
      <ol className="forever-ladder-rows">
        {pageItems.map(({ entry, position }) => (
          <ForeverLadderRow key={characterKey(entry.character)} position={position} entry={entry} />
        ))}
        {visiblePending.map(({ entity, status }) => (
          <ForeverPendingRow key={characterKey(entity)} character={entity} status={status} />
        ))}
      </ol>
      {visibleEntries.length === 0 && visiblePending.length === 0 && <LadderNoResults />}
      <Pager label="Ladder pages" pagination={pagination} pageSize={pageSize} />
    </section>
  );
}
