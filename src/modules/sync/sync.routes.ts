import { Elysia } from "elysia";
import { authGuard } from "../auth/auth.routes";
import { syncController } from "./sync.controller";
import { adjustStockSchema } from "./sync.schema";

export const syncRoutes = new Elysia({ prefix: "/api/sync", tags: ["Sync"] })
  .use(authGuard)
  .post(
    "/adjust",
    ({ body, set }) => syncController.adjust(body, set),
    { body: adjustStockSchema }
  );
