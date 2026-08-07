import { inject, Lifecycle, scoped, singleton } from "tsyringe";
import type { Player } from "@minecraft/server";
import { DDUI, TEXTURE_DEBUG_DDUI_TOKEN } from "../ui/ui.tokens";
import { TextureDebugLogger } from "../shared/logging/logger";
import { TextureIdsSettingsService } from "./texture-ids-settings.service";

@scoped(Lifecycle.ContainerScoped)
export class TextureIdsSettingsModal {
  constructor(
    @inject(TEXTURE_DEBUG_DDUI_TOKEN) private readonly ddui: DDUI,
    @inject(TextureIdsSettingsService) private readonly settings: TextureIdsSettingsService,
    @inject(TextureDebugLogger) private readonly logger: TextureDebugLogger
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

    const form = new this.ddui.CustomForm(player, "Texture IDs Settings")
      .textField("Custom Item Count", customItemCount, {
        description:
          "The custom item count affects the encoding of item IDs > 255. This value should match the number of custom items registered before this add-on's items.",
      })
      .spacer()
      .header("ID Range")
      .textField("Min ID", minId, {
        description: "min vanilla id as of 26.32 is -1125. Future updates will have increasingly negative item IDs",
      })
      .textField("Max ID", maxId, {
        description:
          "max vanilla id as of 26.32 is 845. Vanilla IDs > 256 are shifted more positive by custom items in loaded add-ons.",
      })
      .spacer()
      .header("Upcoming Version")
      .toggle("Upcoming Version Toggle Enabled", upcomingVersionToggle, {
        description:
          "When enabled, upcoming-version items (red_shrub, shelf_mushroom) occupy their own ID slots and shift all later item IDs up.",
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
