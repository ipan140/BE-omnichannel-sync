import "dotenv/config";
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { refreshTokensJob } from "./jobs/refresh-tokens.job";
import { reconcileStockJob } from "./jobs/reconcile-stock.job";
import { authRoutes } from "./modules/auth/auth.routes";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { marketplacesRoutes } from "./modules/marketplaces/marketplaces.routes";
import { productsRoutes } from "./modules/products/products.routes";
import { shopsRoutes } from "./modules/shops/shops.routes";
import { syncRoutes } from "./modules/sync/sync.routes";
import { webhooksRoutes } from "./modules/webhooks/webhooks.routes";

const port = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .use(cors())
  .use(
    swagger({
      path: "/docs",
      documentation: {
        info: {
          title: "Omnichannel Sync API",
          version: "1.0.0",
          description: "API untuk sinkronisasi stok & pesanan Shopee / TikTok Shop",
        },
      },
    })
  )
  .use(refreshTokensJob)
  .use(reconcileStockJob)
  .get("/", () => ({
    service: "omnichannel-sync",
    status: "running",
  }))
  .get("/health", () => ({
    ok: true,
    timestamp: new Date().toISOString(),
  }))
  .use(authRoutes)
  .use(shopsRoutes)
  .use(productsRoutes)
  .use(syncRoutes)
  .use(webhooksRoutes)
  .use(dashboardRoutes)
  .use(marketplacesRoutes)
  .listen(port);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
