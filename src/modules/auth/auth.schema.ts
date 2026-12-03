import { t } from "elysia";

export const registerSchema = t.Object({
  name: t.String({ minLength: 2, maxLength: 100 }),
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 6, maxLength: 128 }),
});

export const loginSchema = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 1 }),
});

export type RegisterInput = typeof registerSchema.static;
export type LoginInput = typeof loginSchema.static;
