import { t } from "elysia";

export const orderWebhookSchema = t.Object({
  shopId: t.String({ minLength: 1 }),
  eventType: t.String({ minLength: 1 }),
  idempotencyKey: t.String({ minLength: 1 }),
  items: t.Array(
    t.Object({
      externalItemId: t.String({ minLength: 1 }),
      externalSkuId: t.Optional(t.String()),
      quantity: t.Integer({ minimum: 1 }),
    })
  ),
});

export type OrderWebhookInput = typeof orderWebhookSchema.static;
