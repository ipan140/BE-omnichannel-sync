import { Elysia } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { dashboardController } from "./dashboard.controller";
import { dashboardQuerySchema } from "./dashboard.schema";

export const dashboardRoutes = new Elysia({ prefix: "/api/dashboard", tags: ["Dashboard"] })
  .use(authGuard)
  .get(
    "/",
    ({ tenantId, query }) => dashboardController.summary(tenantId, query.limit),
    { query: dashboardQuerySchema }
  );
