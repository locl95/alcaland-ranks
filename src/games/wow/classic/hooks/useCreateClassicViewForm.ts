import { FormEvent, useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { userRequest } from '@/shared/api/httpClient.ts';
import { ClassicMode, WowClassicExtraArguments } from '@/features/views/api/view-types.ts';
import {
  formatDuplicateMessage,
  formatLimitError,
  formatNotFoundMessage,
} from '@/features/views/utils.ts';
import {
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/classic/model/character.ts';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { useCharacterRows } from '@/games/wow/classic/hooks/useCharacterRows.ts';

export function useCreateClassicViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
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
  } = useCharacterRows(mode);

  // Each mode has its own realms, so the characters of one can't stay in the other.
  const selectMode = (next: ClassicMode) => {
    if (next === mode) return;
    setMode(next);
    reset();
    setSubmitError(null);
  };

  const errorMessage =
    formatDuplicateMessage(duplicate && formatCharacterName(duplicate)) ??
    formatNotFoundMessage(notFoundRows.map(formatCharacterName), NOT_FOUND_HINT) ??
    submitError;

  const canSubmit = !isSubmitting && !!name.trim() && isReady;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const extraArguments: WowClassicExtraArguments = { type: 'wow_classic', mode, isGuild: false };

    try {
      const { id: operationId, resourceId } = await userRequest<{ id: string; resourceId: string }>(
        'POST',
        '/views',
        {
          name,
          entities: addedRows.map((row) => toEntityRequest(toCharacterRef(row), mode)),
          published: true,
          featured: false,
          game: 'WOW_CLASSIC',
          extraArguments,
        },
      );

      onCreateView({
        operationId,
        simpleView: {
          id: resourceId,
          name,
          owner: '',
          published: true,
          entitiesIds: addedRows.map((_, i) => i),
          game: 'WOW_CLASSIC',
          featured: false,
          extraArguments,
        },
        status: 'pending',
      });

      onClose();
    } catch (err) {
      setSubmitError(
        formatLimitError(err, 'characters') ?? 'Failed to create ladder. Please try again.',
      );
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
    isSubmitting,
    updateRow,
    verifyRow,
    removeRow,
    handleSubmit,
  };
}
