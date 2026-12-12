import { Plus, X } from 'lucide-react';
import {
  CheckStatus,
  VerificationBadge,
} from '@/features/views/components/shared/verification-badge.tsx';
import { RealmSelect } from '@/games/wow/components/realm-select.tsx';
import { CharacterFields } from '@/games/wow/retail/hooks/useCharacterRows.ts';
import { realmsOf } from '@/games/wow/retail/utils.ts';
import './character-row.css';

interface CharacterRowProps {
  character: CharacterFields;
  status: 'draft' | CheckStatus;
  canRemove: boolean;
  /** The row names a guild. */
  isGuild?: boolean;
  onChange: (changes: Partial<CharacterFields>) => void;
  onVerify: () => void;
  onRemove: () => void;
}

export function CharacterRow({
  character,
  status,
  canRemove,
  isGuild = false,
  onChange,
  onVerify,
  onRemove,
}: Readonly<CharacterRowProps>) {
  return (
    <div className="entity-row">
      <input
        className="form-input"
        placeholder={isGuild ? 'Guild name' : 'Name'}
        value={character.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />

      <RealmSelect
        realms={realmsOf(character.region)}
        region={character.region}
        realm={character.realm}
        onRegionChange={(region) => onChange({ region })}
        onRealmChange={(realm) => onChange({ realm })}
      />

      {status === 'draft' ? (
        <button
          type="button"
          className="btn-icon btn-icon-primary"
          onClick={onVerify}
          disabled={!character.name || !character.realm}
          title="Add"
        >
          <Plus size={16} />
        </button>
      ) : (
        <VerificationBadge status={status} noun={isGuild ? 'Guild' : 'Character'} />
      )}

      {canRemove && (
        <button
          type="button"
          className="btn-icon btn-icon-outline"
          onClick={onRemove}
          title="Remove"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
