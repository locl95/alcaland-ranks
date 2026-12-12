import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft, Edit, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '@/shared/game/game.ts';
import { SyncViewResult } from '@/features/views/hooks/useSyncView.ts';
import './view-detail-header.css';

interface ViewDetailHeaderProps {
  title: string;
  sync: SyncViewResult;
  isSyncBlocked?: boolean;
  /** Opens the ladder's edit dialog; null for whoever can't edit it. */
  onEdit: (() => void) | null;
  isEditBlocked: boolean;
}

export function ViewDetailHeader({
  title,
  sync,
  isSyncBlocked = false,
  onEdit,
  isEditBlocked,
}: Readonly<ViewDetailHeaderProps>) {
  const navigate = useNavigate();
  const game = useGame();
  const { isRunning, isDisabled, countdownLabel, statusMessage, lastSyncedAt, triggerSync } = sync;
  const syncLabel = isRunning ? 'Syncing...' : countdownLabel;

  return (
    <div className="view-detail-header">
      <button onClick={() => navigate(`/${game}`)} className="header-back-button">
        <ArrowLeft className="header-icon" />
      </button>
      <h1 className="header-view-title">{title}</h1>
      <div className="header-actions">
        <div className="header-actions-buttons">
          <button
            className="header-sync-button"
            onClick={triggerSync}
            disabled={isDisabled || isSyncBlocked}
            title={statusMessage ?? (countdownLabel ? `Next sync in ${countdownLabel}` : undefined)}
            aria-label={syncLabel ? undefined : 'Sync'}
          >
            <RefreshCw className={`header-icon${isRunning ? ' spin' : ''}`} />
            {syncLabel && <span className="header-button-text">{syncLabel}</span>}
          </button>
          {onEdit && (
            <button
              className="header-edit-button"
              onClick={onEdit}
              disabled={isEditBlocked || isRunning}
              title={isEditBlocked || isRunning ? 'Wait for sync to complete' : undefined}
            >
              <Edit className="header-icon" />
              <span className="header-button-text">Edit</span>
            </button>
          )}
        </div>
        {lastSyncedAt && (
          <p className="header-last-synced">
            Last synced {formatDistanceToNow(new Date(lastSyncedAt), { addSuffix: true })}
          </p>
        )}
      </div>
    </div>
  );
}
