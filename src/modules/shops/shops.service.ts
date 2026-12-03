import { encryptToken } from "../../shared/crypto";
import { shopsRepository } from "./shops.repository";
import type { ConnectShopInput } from "./shops.schema";

export const shopsService = {
  listShops(tenantId: string) {
    return shopsRepository.findByTenant(tenantId);
  },

  connectShop(tenantId: string, input: ConnectShopInput) {
    const expiresInMs = (input.expiresInSeconds ?? 14400) * 1000;
    return shopsRepository.upsertShop({
      tenantId,
      marketplace: input.marketplace,
      externalShopId: input.externalShopId,
      shopName: input.shopName,
      accessToken: encryptToken(input.accessToken),
      refreshToken: encryptToken(input.refreshToken),
      tokenExpiresAt: new Date(Date.now() + expiresInMs),
    });
  },

  async disconnectShop(id: string, tenantId: string) {
    const res = await shopsRepository.deactivate(id, tenantId);
    if (res.count === 0) {
      throw new Error("SHOP_NOT_FOUND");
    }
    return { disconnected: true };
  },
};
