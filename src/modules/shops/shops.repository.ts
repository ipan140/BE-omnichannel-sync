import type { Marketplace } from "@prisma/client";
import { prisma } from "../../shared/database";

export const shopsRepository = {
  findByTenant(tenantId: string) {
    return prisma.shop.findMany({
      where: { tenantId },
      select: {
        id: true,
        marketplace: true,
        externalShopId: true,
        shopName: true,
        tokenExpiresAt: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });
  },

  findByIdAndTenant(id: string, tenantId: string) {
    return prisma.shop.findFirst({ where: { id, tenantId } });
  },

  upsertShop(data: {
    tenantId: string;
    marketplace: Marketplace;
    externalShopId: string;
    shopName: string;
    accessToken: string;
    refreshToken: string;
    tokenExpiresAt: Date;
  }) {
    return prisma.shop.upsert({
      where: {
        marketplace_externalShopId: {
          marketplace: data.marketplace,
          externalShopId: data.externalShopId,
        },
      },
      update: {
        tenantId: data.tenantId,
        shopName: data.shopName,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        tokenExpiresAt: data.tokenExpiresAt,
        isActive: true,
      },
      create: data,
      select: {
        id: true,
        marketplace: true,
        externalShopId: true,
        shopName: true,
        tokenExpiresAt: true,
        isActive: true,
      },
    });
  },

  deactivate(id: string, tenantId: string) {
    return prisma.shop.updateMany({
      where: { id, tenantId },
      data: { isActive: false },
    });
  },
};
