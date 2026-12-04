import { Elysia, t } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { syncController } from "./sync.controller";
import { adjustStockSchema } from "./sync.schema";

export const syncRoutes = new Elysia({ prefix: "/api/sync", tags: ["Sync"] })
  .use(authGuard)
  .get(
    "/movements",
    ({ tenantId, query }) =>
      syncController.movements(tenantId, query.productId, query.limit),
    {
      query: t.Object({
        productId: t.Optional(t.String()),
        limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
      }),
    }
  )
  .post(
    "/adjust",
    ({ body, set }) => syncController.adjust(body, set),
    { body: adjustStockSchema }
  );
