import { t } from "elysia";

export const adjustStockSchema = t.Object({
  productId: t.String({ minLength: 1 }),
  delta: t.Integer(),
  type: t.Union([
    t.Literal("ORDER_DEDUCT"),
    t.Literal("ORDER_CANCEL"),
    t.Literal("MANUAL_ADJUST"),
    t.Literal("RECONCILE"),
  ]),
  reference: t.Optional(t.String()),
});

export type AdjustStockInput = typeof adjustStockSchema.static;
