import { cron } from "@elysiajs/cron";
import { shopeeClient } from "../shared/connectors/shopee.client";
import { tiktokClient } from "../shared/connectors/tiktok.client";
import { decryptToken, encryptToken } from "../shared/crypto";
import { prisma } from "../shared/database";

export const refreshTokensJob = cron({
  name: "refresh-oauth-tokens",
  pattern: "0 */30 * * * *", // Every 30 minutes
  async run() {
    const threshold = new Date(Date.now() + 60 * 60 * 1000);
    const expiringShops = await prisma.shop.findMany({
      where: {
        isActive: true,
        tokenExpiresAt: { lte: threshold },
      },
    });

    for (const shop of expiringShops) {
      try {
        const refreshToken = decryptToken(shop.refreshToken);
        const client = shop.marketplace === "SHOPEE" ? shopeeClient : tiktokClient;
        const pair = await client.refreshToken({
          refreshToken,
          externalShopId: shop.externalShopId,
        });

        await prisma.shop.update({
          where: { id: shop.id },
          data: {
            accessToken: encryptToken(pair.accessToken),
            refreshToken: encryptToken(pair.refreshToken),
            tokenExpiresAt: new Date(Date.now() + pair.expiresInSeconds * 1000),
          },
        });
      } catch (err) {
        console.error(`[refresh-tokens] Failed for shop ${shop.id}:`, err);
      }
    }
  },
});
