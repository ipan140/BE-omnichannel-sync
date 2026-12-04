import { Elysia, t } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { productsController } from "./products.controller";
import { createProductSchema, mapListingSchema, updateProductSchema } from "./products.schema";

export const productsRoutes = new Elysia({ prefix: "/api/products", tags: ["Products"] })
  .use(authGuard)
  .get("/", ({ tenantId }) => productsController.list(tenantId))
  .post(
    "/",
    ({ tenantId, body, set }) => productsController.create(tenantId, body, set),
    { body: createProductSchema }
  )
  .post(
    "/:id/listings",
    ({ tenantId, params, body, set }) =>
      productsController.mapListing(tenantId, params.id, body, set),
    { params: t.Object({ id: t.String() }), body: mapListingSchema }
  )
  .patch(
    "/:id",
    ({ tenantId, params, body, set }) =>
      productsController.update(tenantId, params.id, body, set),
    { params: t.Object({ id: t.String() }), body: updateProductSchema }
  )
  .delete(
    "/:id",
    ({ tenantId, params, set }) => productsController.remove(tenantId, params.id, set),
    { params: t.Object({ id: t.String() }) }
  );
