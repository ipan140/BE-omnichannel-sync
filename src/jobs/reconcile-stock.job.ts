import { cron } from "@elysiajs/cron";
import { shopeeClient } from "../shared/connectors/shopee.client";
import { tiktokClient } from "../shared/connectors/tiktok.client";
import { decryptToken } from "../shared/crypto";
import { prisma } from "../shared/database";

export const reconcileStockJob = cron({
  name: "reconcile-stock",
  pattern: "0 */15 * * * *", // Every 15 minutes
  async run() {
    const activeShops = await prisma.shop.findMany({ where: { isActive: true } });
    const to = new Date();
    const from = new Date(to.getTime() - 20 * 60 * 1000);

    for (const shop of activeShops) {
      try {
        const accessToken = decryptToken(shop.accessToken);
        const client = shop.marketplace === "SHOPEE" ? shopeeClient : tiktokClient;
        await client.getOrders({
          accessToken,
          externalShopId: shop.externalShopId,
          from,
          to,
        });
      } catch (err) {
        console.error(`[reconcile-stock] Failed for shop ${shop.id}:`, err);
      }
    }
  },
});
