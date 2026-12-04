import { t } from "elysia";

export const createProductSchema = t.Object({
  sku: t.String({ minLength: 1, maxLength: 64 }),
  name: t.String({ minLength: 1, maxLength: 200 }),
  masterStock: t.Integer({ minimum: 0 }),
  bufferStock: t.Optional(t.Integer({ minimum: 0 })),
  minStock: t.Optional(t.Integer({ minimum: 0 })),
  basePrice: t.Integer({ minimum: 0 }),
});

export const mapListingSchema = t.Object({
  shopId: t.String({ minLength: 1 }),
  externalItemId: t.String({ minLength: 1 }),
  externalSkuId: t.Optional(t.String()),
  priceMarkupPct: t.Optional(t.Number({ minimum: -50, maximum: 500 })),
});

export const updateProductSchema = t.Object({
  name: t.Optional(t.String({ minLength: 1, maxLength: 200 })),
  bufferStock: t.Optional(t.Integer({ minimum: 0 })),
  minStock: t.Optional(t.Integer({ minimum: 0 })),
  basePrice: t.Optional(t.Integer({ minimum: 0 })),
});

export type CreateProductInput = typeof createProductSchema.static;
export type UpdateProductInput = typeof updateProductSchema.static;
export type MapListingInput = typeof mapListingSchema.static;
