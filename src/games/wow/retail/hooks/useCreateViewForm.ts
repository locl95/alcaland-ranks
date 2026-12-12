import { FormEvent, useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { createLadder } from '@/features/views/api/viewApi.ts';
import { ViewExtraArguments } from '@/features/views/api/view-types.ts';
import { toEntity, useCharacterRows } from '@/games/wow/retail/hooks/useCharacterRows.ts';
import {
  existingGuildViewId,
  formatDuplicateMessage,
  formatGuildTrackedMessage,
  formatLimitError,
  formatNotFoundMessage,
} from '@/features/views/utils.ts';
import { NOT_FOUND_HINT } from '@/games/wow/retail/utils.ts';
import { CreateMode } from '@/games/wow/components/create-mode-toggle.tsx';

const GUILD_EXTRA_ARGUMENTS: ViewExtraArguments = { type: 'wow', isGuild: true };

export function useCreateViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<CreateMode>('characters');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    rows,
    updateRow,
    verifyRow,
    removeRow,
    reset,
    addedRows,
    notFoundRows,
    duplicate,
    isReady,
    trackedViewId,
    trackGuild,
  } = useCharacterRows(mode === 'guild');

  const selectMode = (next: CreateMode) => {
    if (next === mode) return;
    setMode(next);
    reset();
    setSubmitError(null);
  };

  const guild = mode === 'guild' ? addedRows[0] : undefined;
  const ladderName = mode === 'guild' ? (guild?.name.trim() ?? '') : name;

  const errorMessage =
    formatDuplicateMessage(duplicate && duplicate.name.trim()) ??
    formatNotFoundMessage(
      notFoundRows.map((r) => r.name.trim()),
      NOT_FOUND_HINT,
    ) ??
    (trackedViewId && formatGuildTrackedMessage(ladderName)) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !trackedViewId;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const extraArguments = mode === 'guild' ? GUILD_EXTRA_ARGUMENTS : null;

    try {
      onCreateView(
        await createLadder({
          name: ladderName,
          entities: addedRows.map((row) => ({ type: 'wow', ...toEntity(row) })),
          game: 'WOW',
          extraArguments,
        }),
      );
      onClose();
    } catch (err) {
      const existingViewId = guild ? existingGuildViewId(err) : null;
      if (guild && existingViewId) trackGuild(guild, existingViewId);
      else {
        const limitError = formatLimitError(err, 'characters');
        setSubmitError(
          limitError ??
            (mode === 'guild'
              ? 'Failed to create guild ladder. Please try again.'
              : 'Failed to create ladder. Please try again.'),
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    name,
    setName,
    mode,
    selectMode,
    rows,
    canSubmit,
    errorMessage,
    trackedViewId,
    isSubmitting,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  };
}
