import { useEffect, useState } from 'react';
import { Edit } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useSaveEntities } from '@/features/views/hooks/useSaveEntities.ts';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { useView } from '@/features/views/hooks/useView.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { SyncErrorDialog } from '@/features/views/components/shared/sync-error-dialog.tsx';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { toRealmLabel } from '@/games/wow/classic/constants/realms.ts';
import {
  characterKey,
  formatCharacterName,
  fromData,
} from '@/games/wow/classic/model/character.ts';
import { ClassicLadder } from './classic-ladder.tsx';
import { EditClassicView } from './actions/edit-classic-view.tsx';
import '@/features/views/components/shared/empty-state.css';

export function ClassicViewDetail() {
  const { viewId } = useParams();
  const navigate = useNavigate();
  const game = useGame();
  const {
    isValid,
    isLoading,
    viewName,
    rows: characters,
    cachedRows: cachedCharacters,
  } = useLadderData<ClassicCharacter>(viewId);
  const sync = useSyncView(viewId);
  const { view, isOwner } = useView(viewId);
  const settings = view?.extraArguments?.type === 'wow_classic' ? view.extraArguments : null;
  // What the ladder can be edited with: the mode its characters are looked up in. None for a
  // guild ladder, whose members are managed by the backend, following the roster.
  const editMode = isOwner && settings && !settings.isGuild ? settings.mode : null;
  const { isSaving, pending, failed, save, clearFailed } = useSaveEntities(
    viewId,
    viewName,
    characters,
    {
      game: 'WOW_CLASSIC',
      noun: 'characters',
      fromData,
      key: characterKey,
      toRequest: (character) => toEntityRequest(character, editMode!),
    },
  );
  const pendingKeys = new Set(pending.map((p) => characterKey(p.entity)));
  const ladderCharacters = characters.filter((c) => !pendingKeys.has(characterKey(fromData(c))));
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    if (!isValid) navigate(`/${game}`);
  }, [isValid, navigate, game]);

  if (isLoading) return null;

  // As wide as the window, unlike the other games' .page: o7gg's table takes it all.
  return (
    <div>
      <ViewDetailHeader
        title={viewName}
        sync={sync}
        isSyncBlocked={isSaving || isEditOpen}
        actions={
          editMode && (
            <button
              className="header-edit-button"
              onClick={() => setIsEditOpen(true)}
              disabled={isSaving || sync.isRunning}
              title={isSaving || sync.isRunning ? 'Wait for sync to complete' : undefined}
            >
              <Edit className="header-icon" />
              <span className="header-button-text">Edit</span>
            </button>
          )
        }
      />

      {characters.length === 0 && pending.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-title">No characters in this ladder</h3>
          {editMode && (
            <button className="empty-add-btn" onClick={() => setIsEditOpen(true)}>
              + Add
            </button>
          )}
        </div>
      ) : (
        <ClassicLadder
          characters={ladderCharacters}
          cachedCharacters={cachedCharacters}
          pending={pending}
        />
      )}

      {isEditOpen && editMode && (
        <EditClassicView
          characters={characters.map(fromData)}
          mode={editMode}
          onClose={() => setIsEditOpen(false)}
          onSave={save}
        />
      )}

      <SyncErrorDialog
        title="Some characters couldn't be synced"
        description="The following characters were not found or couldn't be processed. Please check that the name, realm and region are correct."
        items={failed.map((character) => ({
          key: characterKey(character),
          name: formatCharacterName(character),
          meta: toRealmLabel(character.realm, character.region),
        }))}
        onClose={clearFailed}
      />
    </div>
  );
}
