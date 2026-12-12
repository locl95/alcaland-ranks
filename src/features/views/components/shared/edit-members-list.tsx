import { ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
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

/** The ones already in a ladder, in its edit dialog, each with a button to take it out. */
export function EditMembersList({ label, members }: Readonly<EditMembersListProps>) {
  return (
    <div className="form-field">
      <span className="form-label">{label}</span>
      <ul className="edit-members" aria-label={label}>
        {members.map(({ key, name, meta, content, onRemove }) => (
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
      </ul>
    </div>
  );
}
