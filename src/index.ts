import "dotenv/config";
import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { swagger } from "@elysiajs/swagger";
import { authRoutes } from "./modules/auth/auth.routes";

const port = Number(process.env.PORT ?? 3000);

const app = new Elysia()
  .use(cors())
  .use(
    swagger({
      documentation: {
        info: {
          title: "Omnichannel Sync API",
          version: "1.0.0",
          description: "API untuk sinkronisasi stok & pesanan Shopee / TikTok Shop",
        },
      },
    })
  )
  .get("/", () => ({
    service: "omnichannel-sync",
    status: "running",
  }))
  .get("/health", () => ({
    ok: true,
    timestamp: new Date().toISOString(),
  }))
  .use(authRoutes)
  .listen(port);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
