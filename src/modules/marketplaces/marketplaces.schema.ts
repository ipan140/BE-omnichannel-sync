import { t } from "elysia";

export const createMarketplaceConfigSchema = t.Object({
  marketplace: t.Union([
    t.Literal("SHOPEE"),
    t.Literal("TIKTOK"),
    t.Literal("LAZADA"),
    t.Literal("CUSTOM_REST"),
  ]),
  name: t.String({ minLength: 1, maxLength: 100 }),
  apiKey: t.String({ minLength: 1 }),
  apiSecret: t.String({ minLength: 1 }),
  baseUrl: t.Optional(t.String()),
  webhookSecret: t.Optional(t.String()),
});

export const updateMarketplaceConfigSchema = t.Object({
  name: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
  apiKey: t.Optional(t.String({ minLength: 1 })),
  apiSecret: t.Optional(t.String({ minLength: 1 })),
  baseUrl: t.Optional(t.String()),
  webhookSecret: t.Optional(t.String()),
  isActive: t.Optional(t.Boolean()),
});

export type CreateMarketplaceConfigInput = typeof createMarketplaceConfigSchema.static;
export type UpdateMarketplaceConfigInput = typeof updateMarketplaceConfigSchema.static;
