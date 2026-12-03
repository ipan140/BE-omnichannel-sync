import { Elysia } from "elysia";
import { jwt } from "@elysiajs/jwt";
import { authController } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";

const jwtSecret = process.env.JWT_SECRET ?? "change-this-to-a-secure-random-string";

export const jwtPlugin = new Elysia({ name: "jwt-plugin" }).use(
  jwt({
    name: "jwt",
    secret: jwtSecret,
    exp: "7d",
  })
);

export const authGuard = new Elysia({ name: "auth-guard" })
  .use(jwtPlugin)
  .derive({ as: "scoped" }, async ({ jwt, headers, set }) => {
    const authHeader = headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
      set.status = 401;
      throw new Error("UNAUTHORIZED");
    }

    const token = authHeader.slice(7);
    const payload = await jwt.verify(token);
    if (!payload || typeof payload.sub !== "string") {
      set.status = 401;
      throw new Error("UNAUTHORIZED");
    }

    return {
      tenantId: payload.sub,
      tenantEmail: typeof payload.email === "string" ? payload.email : "",
    };
  });

export const authRoutes = new Elysia({ prefix: "/api/auth", tags: ["Auth"] })
  .use(jwtPlugin)
  .post(
    "/register",
    ({ body, jwt, set }) => authController.register(body, jwt, set),
    { body: registerSchema }
  )
  .post(
    "/login",
    ({ body, jwt, set }) => authController.login(body, jwt, set),
    { body: loginSchema }
  )
  .use(authGuard)
  .get("/me", ({ tenantId, set }) => authController.me(tenantId, set));
