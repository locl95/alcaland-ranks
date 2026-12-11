import { FormEvent, useState } from 'react';
import { View } from '@/features/views/model/view.ts';
import { userRequest } from '@/shared/api/httpClient.ts';
import { ClassicMode, WowClassicExtraArguments } from '@/features/views/api/view-types.ts';
import {
  existingGuildViewId,
  formatDuplicateMessage,
  formatGuildTrackedMessage,
  formatLimitError,
  formatNotFoundMessage,
} from '@/features/views/utils.ts';
import {
  formatCharacterName,
  NOT_FOUND_HINT,
  toCharacterRef,
} from '@/games/wow/classic/model/character.ts';
import { toEntityRequest } from '@/games/wow/classic/api/classic-entity-api.ts';
import { CreateMode } from '@/games/wow/components/create-mode-toggle.tsx';
import { useCharacterRows } from '@/games/wow/classic/hooks/useCharacterRows.ts';

export function useCreateClassicViewForm(onClose: () => void, onCreateView: (view: View) => void) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<ClassicMode>('ERA_HARDCORE');
  const [contents, setContents] = useState<CreateMode>('characters');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isGuild = contents === 'guild';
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
  } = useCharacterRows(mode, isGuild);

  // Each mode has its own realms, so the characters of one can't stay in the other.
  const selectMode = (next: ClassicMode) => {
    if (next === mode) return;
    setMode(next);
    reset();
    setSubmitError(null);
  };

  const selectContents = (next: CreateMode) => {
    if (next === contents) return;
    setContents(next);
    reset();
    setSubmitError(null);
  };

  const addedCharacters = addedRows.map(toCharacterRef);
  // A guild ladder takes its guild's name.
  const ladderName = isGuild ? (addedCharacters[0]?.name.trim() ?? '') : name;

  const errorMessage =
    formatDuplicateMessage(duplicate && formatCharacterName(duplicate)) ??
    formatNotFoundMessage(notFoundRows.map(formatCharacterName), NOT_FOUND_HINT) ??
    (trackedViewId && formatGuildTrackedMessage(ladderName)) ??
    submitError;

  const canSubmit = !isSubmitting && !!ladderName.trim() && isReady && !trackedViewId;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSubmitError(null);
    setIsSubmitting(true);

    const extraArguments: WowClassicExtraArguments = { type: 'wow_classic', mode, isGuild };

    try {
      const { id: operationId, resourceId } = await userRequest<{ id: string; resourceId: string }>(
        'POST',
        '/views',
        {
          name: ladderName,
          entities: addedCharacters.map((character) => toEntityRequest(character, mode)),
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
          name: ladderName,
          owner: '',
          published: true,
          entitiesIds: addedCharacters.map((_, i) => i),
          game: 'WOW_CLASSIC',
          featured: false,
          extraArguments,
        },
        status: 'pending',
      });

      onClose();
    } catch (err) {
      const existingViewId = isGuild ? existingGuildViewId(err) : null;
      if (existingViewId) trackGuild(addedCharacters[0], existingViewId);
      else {
        setSubmitError(
          formatLimitError(err, 'characters') ?? 'Failed to create ladder. Please try again.',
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
    contents,
    selectContents,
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
