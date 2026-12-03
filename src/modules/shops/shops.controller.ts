import { shopsService } from "./shops.service";
import type { ConnectShopInput } from "./shops.schema";

export const shopsController = {
  async list(tenantId: string) {
    const shops = await shopsService.listShops(tenantId);
    return { shops };
  },

  async connect(tenantId: string, body: ConnectShopInput, set: { status?: number | string }) {
    const shop = await shopsService.connectShop(tenantId, body);
    set.status = 201;
    return { shop };
  },

  async disconnect(id: string, tenantId: string, set: { status?: number | string }) {
    try {
      return await shopsService.disconnectShop(id, tenantId);
    } catch (err) {
      if (err instanceof Error && err.message === "SHOP_NOT_FOUND") {
        set.status = 404;
        return { error: "Shop not found" };
      }
      throw err;
    }
  },
};
