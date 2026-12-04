import { cache } from "../../shared/cache";
import { shopeeClient } from "../../shared/connectors/shopee.client";
import { tiktokClient } from "../../shared/connectors/tiktok.client";
import { decryptToken } from "../../shared/crypto";
import { stockQueue } from "../../shared/queue";
import { syncRepository } from "./sync.repository";
import type { AdjustStockInput } from "./sync.schema";

export const syncService = {
  adjustAndFanOut(input: AdjustStockInput) {
    return stockQueue.enqueue(input.productId, async () => {
      const updated = await syncRepository.applyStockDelta({
        productId: input.productId,
        delta: input.delta,
        type: input.type,
        reference: input.reference,
      });

      const product = await syncRepository.getProductWithListings(updated.id);
      if (!product) return { product: updated, syncedListings: 0 };

      const sellableStock = Math.max(0, product.masterStock - product.bufferStock);
      const lowStockAlert = sellableStock <= product.minStock;
      let syncedCount = 0;

      for (const listing of product.listings) {
        if (!listing.shop.isActive) continue;
        if (!cache.allowRequest(`rate:${listing.shopId}`, 20, 1000)) {
          await syncRepository.markListingError(listing.id, "Rate limit exceeded");
          continue;
        }

        const channelPrice = Math.round(
          product.basePrice * (1 + listing.priceMarkupPct / 100)
        );

        try {
          const accessToken = decryptToken(listing.shop.accessToken);
          const client = listing.marketplace === "SHOPEE" ? shopeeClient : tiktokClient;

          await client.updateStock({
            accessToken,
            externalShopId: listing.shop.externalShopId,
            externalItemId: listing.externalItemId,
            externalSkuId: listing.externalSkuId,
            stock: sellableStock,
          });

          await syncRepository.markListingSynced(listing.id, sellableStock, channelPrice);
          syncedCount++;
        } catch (err) {
          const message = err instanceof Error ? err.message : "Unknown sync error";
          await syncRepository.markListingError(listing.id, message);
        }
      }

      return {
        product: updated,
        sellableStock,
        lowStockAlert,
        syncedListings: syncedCount,
      };
    });
  },

  listMovements(tenantId: string, productId?: string, limit?: number) {
    return syncRepository.listMovements(tenantId, productId, limit);
  },
};
