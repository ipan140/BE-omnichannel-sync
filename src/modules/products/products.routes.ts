import { Elysia, t } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { productsController } from "./products.controller";
import { createProductSchema, mapListingSchema } from "./products.schema";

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
  );
