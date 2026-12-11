import { Plus, X } from 'lucide-react';
import { ClassicMode } from '@/features/views/api/view-types.ts';
import {
  CheckStatus,
  VerificationBadge,
} from '@/features/views/components/shared/verification-badge.tsx';
import { RealmSelect } from '@/games/wow/components/realm-select.tsx';
import { realmsOf } from '@/games/wow/classic/constants/realms.ts';
import { CharacterRef, isCompleteCharacter } from '@/games/wow/classic/model/character.ts';
import './character-row.css';

interface CharacterRowProps {
  character: CharacterRef;
  mode: ClassicMode;
  status: 'draft' | CheckStatus;
  canRemove: boolean;
  /** The row names a guild. */
  isGuild?: boolean;
  onChange: (changes: Partial<CharacterRef>) => void;
  onVerify: () => void;
  onRemove: () => void;
}

export function CharacterRow({
  character,
  mode,
  status,
  canRemove,
  isGuild = false,
  onChange,
  onVerify,
  onRemove,
}: Readonly<CharacterRowProps>) {
  return (
    <div className="classic-character-row">
      <input
        className="form-input"
        placeholder={isGuild ? 'Guild name' : 'Name'}
        aria-label={isGuild ? 'Guild name' : 'Name'}
        value={character.name}
        onChange={(e) => onChange({ name: e.target.value })}
      />
      <RealmSelect
        realms={realmsOf(mode, character.region)}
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
          disabled={!isCompleteCharacter(character)}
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
