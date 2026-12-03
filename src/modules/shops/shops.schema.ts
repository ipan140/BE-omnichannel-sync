import { t } from "elysia";

export const connectShopSchema = t.Object({
  marketplace: t.Union([t.Literal("SHOPEE"), t.Literal("TIKTOK")]),
  externalShopId: t.String({ minLength: 1 }),
  shopName: t.String({ minLength: 1 }),
  accessToken: t.String({ minLength: 1 }),
  refreshToken: t.String({ minLength: 1 }),
  expiresInSeconds: t.Optional(t.Number({ minimum: 60 })),
});

export const oauthCallbackQuerySchema = t.Object({
  code: t.String({ minLength: 1 }),
  shop_id: t.Optional(t.String()),
});

export type ConnectShopInput = typeof connectShopSchema.static;
