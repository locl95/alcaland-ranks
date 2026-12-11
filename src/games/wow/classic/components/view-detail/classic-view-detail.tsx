import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { useLadderData } from '@/features/views/hooks/useLadderData.ts';
import { useSyncView } from '@/features/views/hooks/useSyncView.ts';
import { ViewDetailHeader } from '@/features/views/components/view-detail/view-detail-header.tsx';
import { ClassicCharacter } from '@/games/wow/classic/api/classic-types.ts';
import { ClassicLadder } from './classic-ladder.tsx';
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

  useEffect(() => {
    if (!isValid) navigate(`/${game}`);
  }, [isValid, navigate, game]);

  if (isLoading) return null;

  // As wide as the window, unlike the other games' .page: o7gg's table takes it all.
  return (
    <div>
      <ViewDetailHeader title={viewName} sync={sync} />
      {characters.length === 0 ? (
        <div className="empty-state">
          <h3 className="empty-title">No characters in this ladder</h3>
        </div>
      ) : (
        <ClassicLadder characters={characters} cachedCharacters={cachedCharacters} />
      )}
    </div>
  );
}
