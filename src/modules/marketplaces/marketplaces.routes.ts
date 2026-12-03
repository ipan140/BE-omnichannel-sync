import { Elysia, t } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { marketplacesController } from "./marketplaces.controller";
import {
  createMarketplaceConfigSchema,
  updateMarketplaceConfigSchema,
} from "./marketplaces.schema";

export const marketplacesRoutes = new Elysia({
  prefix: "/api/marketplaces",
  tags: ["Marketplaces"],
})
  .use(authGuard)
  .get("/", ({ tenantId }) => marketplacesController.list(tenantId))
  .post(
    "/",
    ({ tenantId, body, set }) => marketplacesController.create(tenantId, body, set),
    { body: createMarketplaceConfigSchema }
  )
  .patch(
    "/:id",
    ({ params, tenantId, body, set }) =>
      marketplacesController.update(params.id, tenantId, body, set),
    { params: t.Object({ id: t.String() }), body: updateMarketplaceConfigSchema }
  )
  .delete(
    "/:id",
    ({ params, tenantId, set }) => marketplacesController.remove(params.id, tenantId, set),
    { params: t.Object({ id: t.String() }) }
  );
