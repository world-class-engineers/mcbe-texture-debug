import { inject, Lifecycle, scoped, singleton } from "tsyringe";
import { TextureDebugWorldStorage } from "../shared/storage";
import { TextureDebugLogger } from "../shared/logging/logger";

const CUSTOM_ITEM_COUNT_KEY = "texture_debug:custom_item_count";
const MIN_ID_KEY = "texture_debug:min_id";
const MAX_ID_KEY = "texture_debug:max_id";
const UPCOMING_VERSION_TOGGLE_KEY = "texture_debug:upcoming_version_toggle";

const DEFAULT_MIN_ID = -1500;
const DEFAULT_MAX_ID = 1500;

export interface TextureIdsSettings {
  customItemCount: number;
  minId: number;
  maxId: number;
}

@scoped(Lifecycle.ContainerScoped)
export class TextureIdsSettingsService {
  constructor(
    @inject(TextureDebugWorldStorage) private readonly worldStorage: TextureDebugWorldStorage,
    @inject(TextureDebugLogger) private readonly logger: TextureDebugLogger
  ) {}

  getCustomItemCount(): number {
    return this.worldStorage.get<number>(CUSTOM_ITEM_COUNT_KEY) ?? 0;
  }

  setCustomItemCount(count: number): void {
    this.worldStorage.set(CUSTOM_ITEM_COUNT_KEY, count);
  }

  getMinId(): number {
    return this.worldStorage.get<number>(MIN_ID_KEY) ?? DEFAULT_MIN_ID;
  }

  setMinId(id: number): void {
    this.worldStorage.set(MIN_ID_KEY, id);
  }

  getMaxId(): number {
    return this.worldStorage.get<number>(MAX_ID_KEY) ?? DEFAULT_MAX_ID;
  }

  setMaxId(id: number): void {
    this.worldStorage.set(MAX_ID_KEY, id);
  }

  getUpcomingVersionToggleEnabled(): boolean {
    return this.worldStorage.get<boolean>(UPCOMING_VERSION_TOGGLE_KEY) ?? false;
  }

  setUpcomingVersionToggleEnabled(enabled: boolean): void {
    this.worldStorage.set(UPCOMING_VERSION_TOGGLE_KEY, enabled);
  }
}
