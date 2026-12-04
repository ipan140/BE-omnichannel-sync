import type { Marketplace } from "@prisma/client";
import { prisma } from "../../shared/database";

export const productsRepository = {
  findByTenant(tenantId: string) {
    return prisma.product.findMany({
      where: { tenantId },
      include: { listings: true },
      orderBy: { createdAt: "desc" },
    });
  },

  findByIdAndTenant(id: string, tenantId: string) {
    return prisma.product.findFirst({
      where: { id, tenantId },
      include: { listings: true },
    });
  },

  createProduct(data: {
    tenantId: string;
    sku: string;
    name: string;
    masterStock: number;
    bufferStock: number;
    minStock: number;
    basePrice: number;
  }) {
    return prisma.product.create({ data });
  },

  upsertListing(data: {
    productId: string;
    shopId: string;
    marketplace: Marketplace;
    externalItemId: string;
    externalSkuId: string | null;
    priceMarkupPct: number;
  }) {
    return prisma.listing.create({ data });
  },

  updateByIdAndTenant(
    id: string,
    tenantId: string,
    data: { name?: string; bufferStock?: number; minStock?: number; basePrice?: number }
  ) {
    return prisma.product.updateMany({ where: { id, tenantId }, data });
  },

  deleteByIdAndTenant(id: string, tenantId: string) {
    return prisma.product.deleteMany({ where: { id, tenantId } });
  },
};
