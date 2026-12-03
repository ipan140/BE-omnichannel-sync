import { prisma } from "../../shared/database";

export const dashboardRepository = {
  async getSummary(tenantId: string, limit = 10) {
    const [activeShops, products, failedSyncs, failedWebhooks] = await Promise.all([
      prisma.shop.count({ where: { tenantId, isActive: true } }),
      prisma.product.findMany({
        where: { tenantId },
        select: { id: true, sku: true, name: true, masterStock: true, bufferStock: true, minStock: true },
      }),
      prisma.listing.findMany({
        where: {
          product: { tenantId },
          lastSyncError: { not: null },
        },
        select: {
          id: true,
          marketplace: true,
          externalItemId: true,
          lastSyncError: true,
          updatedAt: true,
        },
        take: limit,
        orderBy: { updatedAt: "desc" },
      }),
      prisma.webhookEvent.findMany({
        where: { shop: { tenantId }, status: "FAILED" },
        select: { id: true, eventType: true, error: true, retryCount: true, createdAt: true },
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const totalMasterStock = products.reduce((sum, p) => sum + p.masterStock, 0);
    const lowStockProducts = products.filter(
      (p) => Math.max(0, p.masterStock - p.bufferStock) <= p.minStock
    );

    return {
      activeShops,
      totalProducts: products.length,
      totalMasterStock,
      lowStockCount: lowStockProducts.length,
      lowStockProducts,
      failedSyncs,
      failedWebhooks,
    };
  },
};
