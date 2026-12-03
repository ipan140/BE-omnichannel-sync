import { Elysia, t } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { shopsController } from "./shops.controller";
import { connectShopSchema, oauthCallbackQuerySchema } from "./shops.schema";

export const shopsRoutes = new Elysia({ prefix: "/api/shops", tags: ["Shops"] })
  .get(
    "/shopee/callback",
    ({ query }) => ({
      marketplace: "SHOPEE",
      code: query.code,
      shopId: query.shop_id ?? null,
      message: "OAuth callback received. Exchange code via POST /api/shops/connect",
    }),
    { query: oauthCallbackQuerySchema }
  )
  .get(
    "/tiktok/callback",
    ({ query }) => ({
      marketplace: "TIKTOK",
      code: query.code,
      message: "OAuth callback received. Exchange code via POST /api/shops/connect",
    }),
    { query: oauthCallbackQuerySchema }
  )
  .use(authGuard)
  .get("/", ({ tenantId }) => shopsController.list(tenantId))
  .post(
    "/connect",
    ({ tenantId, body, set }) => shopsController.connect(tenantId, body, set),
    { body: connectShopSchema }
  )
  .delete(
    "/:id",
    ({ params, tenantId, set }) => shopsController.disconnect(params.id, tenantId, set),
    { params: t.Object({ id: t.String() }) }
  );
