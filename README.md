# Omnichannel Sync

Backend API untuk sinkronisasi stok, harga, dan pesanan multi-marketplace (**Shopee**, **TikTok Shop**, **Lazada**, dan **Custom REST**) menggunakan **Bun**, **Elysia**, **Prisma 7**, dan **PostgreSQL**.

## Tech Stack

- **Runtime & Framework**: Bun + Elysia
- **Database & ORM**: PostgreSQL + Prisma 7 (`@prisma/adapter-pg`)
- **Auth & Security**: JWT (`@elysiajs/jwt`), AES-256-GCM token encryption, HMAC-SHA256 webhook verification
- **Docs & Jobs**: OpenAPI/Scalar (`/docs`), `@elysiajs/cron`, `@elysiajs/cors`

## Setup Lokal

1. **Install dependencies**
   ```bash
   bun install
   ```

2. **Konfigurasi environment**
   Salin `.env.example` ke `.env` dan sesuaikan `DATABASE_URL`, `JWT_SECRET`, serta `ENCRYPTION_KEY` (64 karakter hex):
   ```bash
   cp .env.example .env
   ```

3. **Jalankan PostgreSQL (via Docker)**
   ```bash
   docker compose up -d postgres
   ```

4. **Migrasi database & generate Prisma Client**
   ```bash
   bunx prisma migrate dev
   bunx prisma generate
   ```

5. **Jalankan server**
   ```bash
   bun run src/index.ts
   ```
   Server berjalan di `http://localhost:3000` dan dokumentasi OpenAPI tersedia di `http://localhost:3000/docs`.

## Testing

```bash
bun test
```

## Endpoint Utama

- **Health**: `GET /`, `GET /health`
- **Auth**: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Marketplaces (API Keys)**: `GET / POST /api/marketplaces`, `PATCH / DELETE /api/marketplaces/:id`
- **Shops**: `GET /api/shops`, `POST /api/shops/connect`, `DELETE /api/shops/:id`, `GET /api/shops/shopee/callback`, `GET /api/shops/tiktok/callback`
- **Products**: `GET / POST /api/products`, `PATCH / DELETE /api/products/:id`, `POST /api/products/:id/listings`
- **Sync**: `POST /api/sync/adjust`, `GET /api/sync/movements`
- **Webhooks**: `POST /api/webhooks/orders`, `POST /api/webhooks/:id/retry`
- **Dashboard**: `GET /api/dashboard`
