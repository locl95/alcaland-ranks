import { Search } from 'lucide-react';
import './form-controls.css';
import './name-search.css';

interface NameSearchProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

/** Filters a list by name; `matchesName` does the matching. */
export function NameSearch({ label, value, onChange }: Readonly<NameSearchProps>) {
  return (
    <label className="name-search">
      <Search className="name-search-icon" aria-hidden={true} />
      <input
        className="form-input"
        type="search"
        placeholder={label}
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
