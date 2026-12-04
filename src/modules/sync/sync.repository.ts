import type { MovementType } from "@prisma/client";
import { prisma } from "../../shared/database";

export const syncRepository = {
  getProductWithListings(productId: string) {
    return prisma.product.findUnique({
      where: { id: productId },
      include: { listings: { include: { shop: true } } },
    });
  },

  async applyStockDelta(params: {
    productId: string;
    delta: number;
    type: MovementType;
    reference?: string;
  }) {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: params.productId } });
      if (!product) throw new Error("PRODUCT_NOT_FOUND");

      const nextStock = Math.max(0, product.masterStock + params.delta);
      const updated = await tx.product.update({
        where: { id: product.id },
        data: { masterStock: nextStock },
      });

      await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: params.type,
          delta: params.delta,
          stockAfter: nextStock,
          reference: params.reference,
        },
      });

      return updated;
    });
  },

  markListingSynced(listingId: string, stock: number, price: number) {
    return prisma.listing.update({
      where: { id: listingId },
      data: {
        syncedStock: stock,
        syncedPrice: price,
        lastSyncedAt: new Date(),
        lastSyncError: null,
      },
    });
  },

  markListingError(listingId: string, error: string) {
    return prisma.listing.update({
      where: { id: listingId },
      data: { lastSyncError: error },
    });
  },

  listMovements(tenantId: string, productId?: string, limit = 50) {
    return prisma.stockMovement.findMany({
      where: {
        product: { tenantId },
        ...(productId ? { productId } : {}),
      },
      include: {
        product: { select: { id: true, sku: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  },
};
