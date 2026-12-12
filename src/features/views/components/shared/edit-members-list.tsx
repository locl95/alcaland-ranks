import { KeyboardEvent, ReactNode, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ENTITY_PAGE_SIZE, useEntityPage } from '@/features/views/hooks/useEntityPage.ts';
import { usePageSize } from '@/features/views/hooks/usePageSize.ts';
import { matchesName } from '@/features/views/model/name-search.ts';
import { NameSearch } from './name-search.tsx';
import { Pager } from './pager.tsx';
import './edit-members-list.css';

interface EditMember {
  key: string;
  name: string;
  /** Beside the name, to tell apart two that share it: the region, the realm. */
  meta?: string;
  /** What the row shows instead of name and meta, when a game has more to tell. */
  content?: ReactNode;
  onRemove: () => void;
}

interface EditMembersListProps {
  /** What the ladder is made of: "Characters", "Players". */
  label: string;
  members: EditMember[];
}

// Enter in the search would send the form it sits in, saving the ladder.
const ignoreEnter = (e: KeyboardEvent) => {
  if (e.key === 'Enter') e.preventDefault();
};

/**
 * The ones already in a ladder, in its edit dialog, each with a button to take it out. Past one
 * page it is searched and paged like the ladder itself.
 */
export function EditMembersList({ label, members }: Readonly<EditMembersListProps>) {
  const [search, setSearch] = useState('');
  const isLong = members.length > ENTITY_PAGE_SIZE;
  const found = isLong ? members.filter(({ name }) => matchesName(name, search)) : members;
  const pageSize = usePageSize(members.length);
  const { pageItems, pagination } = useEntityPage(found, pageSize.rowsPerPage);
  const noun = label.toLowerCase();

  return (
    <div className="form-field">
      <span className="form-label">{label}</span>
      {isLong && (
        <div onKeyDown={ignoreEnter}>
          <NameSearch
            label={`Search ${noun}`}
            value={search}
            onChange={(value) => {
              setSearch(value);
              pagination.goFirst();
            }}
          />
        </div>
      )}
      {/* Keyed by page, so each one starts from its top. */}
      <ul
        key={pagination.page}
        className={`edit-members${isLong ? ' edit-members--long' : ''}`}
        aria-label={label}
      >
        {pageItems.map(({ key, name, meta, content, onRemove }) => (
          <li key={key} className="edit-member">
            {content ?? (
              <>
                <span className="edit-member-name">{name}</span>
                {meta && <span className="edit-member-meta">{meta}</span>}
              </>
            )}
            <button
              type="button"
              className="btn-icon btn-icon-outline"
              onClick={onRemove}
              aria-label={`Remove ${name}`}
              title="Remove"
            >
              <Trash2 size={16} />
            </button>
          </li>
        ))}
        {found.length === 0 && members.length > 0 && (
          <li className="edit-members-none">No {noun} match.</li>
        )}
      </ul>
      <Pager label={`${label} pages`} pagination={pagination} pageSize={pageSize} />
    </div>
  );
}
