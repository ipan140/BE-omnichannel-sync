import type { Marketplace, Prisma } from "@prisma/client";
import { prisma } from "../../shared/database";

export const webhooksRepository = {
  findByIdempotency(idempotency: string) {
    return prisma.webhookEvent.findUnique({ where: { idempotency } });
  },

  findByIdAndTenant(id: string, tenantId: string) {
    return prisma.webhookEvent.findFirst({
      where: { id, shop: { tenantId } },
    });
  },

  findShop(shopId: string) {
    return prisma.shop.findUnique({ where: { id: shopId } });
  },

  findListing(shopId: string, externalItemId: string, externalSkuId?: string) {
    return prisma.listing.findFirst({
      where: {
        shopId,
        externalItemId,
        ...(externalSkuId ? { externalSkuId } : {}),
      },
    });
  },

  createEvent(data: {
    shopId: string;
    marketplace: Marketplace;
    eventType: string;
    idempotency: string;
    payload: Prisma.InputJsonValue;
  }) {
    return prisma.webhookEvent.create({ data });
  },

  markProcessed(id: string) {
    return prisma.webhookEvent.update({
      where: { id },
      data: { status: "PROCESSED", processedAt: new Date(), error: null },
    });
  },

  markFailed(id: string, error: string, retryCount: number) {
    const backoffMs = Math.min(60_000 * 2 ** retryCount, 3_600_000);
    return prisma.webhookEvent.update({
      where: { id },
      data: {
        status: "FAILED",
        error,
        retryCount: retryCount + 1,
        nextRetryAt: new Date(Date.now() + backoffMs),
      },
    });
  },
};
