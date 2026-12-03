import { t } from "elysia";

export const dashboardQuerySchema = t.Object({
  limit: t.Optional(t.Numeric({ minimum: 1, maximum: 50 })),
});
