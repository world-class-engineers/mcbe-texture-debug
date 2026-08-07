import { inject, Lifecycle, scoped } from "tsyringe";
import type { ItemTypes, Player } from "@minecraft/server";
import { DDUI, TEXTURE_DEBUG_DDUI_TOKEN } from "../ui/ui.tokens";
import { TextureDebugLogger } from "../shared/logging/logger";
import { TextureIdsSettingsService } from "./texture-ids-settings.service";
import { VANILLA_MAX_ID_WITHOUT_MODIFICATION } from "./item-texture";
import ids from "./item-numerical-ids.toggle.json";
import { TEXTURE_DEBUG_ITEM_TYPES_TOKEN } from "../shared/global-tokens";

@scoped(Lifecycle.ContainerScoped)
export class TextureIdsSettingsModal {
  constructor(
    @inject(TEXTURE_DEBUG_DDUI_TOKEN) private readonly ddui: DDUI,
    @inject(TextureIdsSettingsService) private readonly settings: TextureIdsSettingsService,
    @inject(TextureDebugLogger) private readonly logger: TextureDebugLogger,
    @inject(TEXTURE_DEBUG_ITEM_TYPES_TOKEN) private readonly itemTypes: typeof ItemTypes
  ) {}

  async show(player: Player): Promise<void> {
    const currentCount = this.settings.getCustomItemCount();
    const currentMinId = this.settings.getMinId();
    const currentMaxId = this.settings.getMaxId();
    const currentUpcomingVersionToggle = this.settings.getUpcomingVersionToggleEnabled();

    const customItemCount = new this.ddui.ObservableString(String(currentCount), {
      clientWritable: true,
    });

    const minId = new this.ddui.ObservableString(String(currentMinId), {
      clientWritable: true,
    });

    const maxId = new this.ddui.ObservableString(String(currentMaxId), {
      clientWritable: true,
    });

    const upcomingVersionToggle = new this.ddui.ObservableBoolean(currentUpcomingVersionToggle, {
      clientWritable: true,
    });

    const detectedMinId = Math.min(...Object.values(ids));
    const detectedMaxId = Math.max(...Object.values(ids));
    const detectedCustomItemCount = this.itemTypes.getAll().filter((it) => !it.id.startsWith("minecraft:")).length;

    const form = new this.ddui.CustomForm(player, "Texture IDs Settings")
      .textField("Custom Item Count", customItemCount, {
        description: `The custom item count affects the encoding of item IDs > ${VANILLA_MAX_ID_WITHOUT_MODIFICATION}. This value should match the number of custom items registered before this add-on's items. Current detected custom item type count is ${detectedCustomItemCount}`,
      })
      .spacer()
      .header("ID Range")
      .textField("Min ID", minId, {
        description: `min vanilla id is ${detectedMinId}. Future updates will have increasingly negative item IDs`,
      })
      .textField("Max ID", maxId, {
        description: `max vanilla id is ${detectedMaxId}. Vanilla IDs > ${VANILLA_MAX_ID_WITHOUT_MODIFICATION} are shifted more positive by custom items in loaded add-ons.`,
      })
      .spacer()
      .header("Upcoming Version")
      .toggle("Upcoming Version Toggle Enabled", upcomingVersionToggle, {
        description:
          "When enabled, upcoming-version items (red_shrub, shelf_mushroom) occupy their own ID slots as if they were custom add-on items and shift all later item IDs up.",
      });

    try {
      await form.show();
      const newCount = parseInt(customItemCount.getData(), 10);
      const newMinId = parseInt(minId.getData(), 10);
      const newMaxId = parseInt(maxId.getData(), 10);
      this.settings.setCustomItemCount(newCount);
      this.settings.setMinId(newMinId);
      this.settings.setMaxId(newMaxId);
      this.settings.setUpcomingVersionToggleEnabled(upcomingVersionToggle.getData());
    } catch (e) {
      this.logger.debug(e);
    }
  }
}
