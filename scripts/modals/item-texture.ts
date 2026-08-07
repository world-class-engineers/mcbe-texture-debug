import itemNumericalIds from "./item-numerical-ids.json";
import { UNKNOWN_TEXTURE } from "../ui/shared-textures";

type ItemIdWithKnownNumericalId = keyof typeof itemNumericalIds;

export const VANILLA_MAX_ID_WITHOUT_MODIFICATION = 849;
export const MAX_CUSTOM_ITEM_SHIFT = 2418 - VANILLA_MAX_ID_WITHOUT_MODIFICATION;

/**
 * translates an item id string to a renderable value
 * @param itemId the `minecraft:some_id` id string
 * @param customItemCount number of custom items, used for encoding item IDs > 255
 * @param ids the item-numerical-ids mapping to use; pass the toggle version when upcoming-version items are enabled
 * @returns
 *   - the unknown texture value if the item id namespace is not 'minecraft:'
 *   - the texture path if there is a texture override defined for the item id
 *   - the internal runtime numeric ID
 */
export function getItemTexture(
  itemId: string,
  customItemCount = NaN,
  ids: Record<string, number> = itemNumericalIds
): string | number {
  const baseItemId = itemId.split("+")[0];
  if (!baseItemId.startsWith("minecraft:")) {
    return UNKNOWN_TEXTURE;
  }

  if (baseItemId in ids) {
    const id = ids[baseItemId as ItemIdWithKnownNumericalId];
    if (id > VANILLA_MAX_ID_WITHOUT_MODIFICATION && isNaN(customItemCount)) {
      throw new Error(
        `Cannot compute a runtime numeric ID for ${itemId}(${id}) without knowing how many custom items exist.`
      );
    }

    const encoded =
      id + (id <= VANILLA_MAX_ID_WITHOUT_MODIFICATION ? 0 : Math.min(customItemCount, MAX_CUSTOM_ITEM_SHIFT)) * 65536;

    return encoded;
  }

  return UNKNOWN_TEXTURE;
}
