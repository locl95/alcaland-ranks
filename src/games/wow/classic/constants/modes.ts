import { ClassicMode } from '@/features/views/api/view-types.ts';

/** The modes a ladder can be created for: the vanilla ones, whose talents Wowhead can show. */
export const VANILLA_MODES: { value: ClassicMode; label: string }[] = [
  { value: 'ERA_HARDCORE', label: 'Hardcore' },
  { value: 'ERA', label: 'Era' },
];
