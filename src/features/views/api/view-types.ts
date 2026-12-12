/** The WoW Classic a ladder follows. Each has its own realms and characters. */
export type ClassicMode = 'ERA' | 'ERA_HARDCORE' | 'ANNIVERSARY';

export interface WowExtraArguments {
  type: 'wow';
  isGuild: boolean;
}

export interface WowClassicExtraArguments {
  type: 'wow_classic';
  mode: ClassicMode;
  isGuild: boolean;
}

export type ViewExtraArguments = WowExtraArguments | WowClassicExtraArguments;

export interface ViewDataResponse<T> {
  viewName: string;
  data: T[];
}

export interface ViewMetadata {
  totalCount?: number | null;
}

export type Game = 'WOW' | 'LOL' | 'WOW_FOREVER' | 'WOW_CLASSIC';

export type VerifyResult = 'valid' | 'invalid' | 'unverified';

export interface GuildVerifyResult {
  result: VerifyResult;
  /** The view that already tracks this guild. */
  viewId: string | null;
}

export interface SimpleView {
  id: string;
  name: string;
  owner: string;
  published: boolean;
  entitiesIds: number[];
  game: Game;
  featured: boolean;
  extraArguments?: ViewExtraArguments | null;
  lastSyncedAt?: string | null;
}

export interface ViewResponse {
  owner: string;
  extraArguments?: ViewExtraArguments | null;
}

export interface GetViewsResponse {
  metadata?: ViewMetadata | null;
  records: SimpleView[];
}

export type OperationStatus = 'PENDING' | 'COMPLETED' | 'FAILED';

export interface OperationResult {
  id: string;
  status: OperationStatus;
  resourceId?: string;
}
