import { EntityStatus } from '@/features/views/hooks/useSaveEntities.ts';
import { PendingStatus } from '@/features/views/components/shared/pending-status.tsx';
import { CharacterRef, formatCharacterName } from '@/games/wow/classic/model/character.ts';

interface ClassicPendingRowProps {
  character: CharacterRef;
  status: EntityStatus;
}

export function ClassicPendingRow({ character, status }: Readonly<ClassicPendingRowProps>) {
  return (
    <tr className="classic-row--pending">
      <td colSpan={5}>
        <div className="classic-pending">
          <span className="classic-character-name">{formatCharacterName(character)}</span>
          <PendingStatus status={status} />
        </div>
      </td>
    </tr>
  );
}
