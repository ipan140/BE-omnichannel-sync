import { authService } from "./auth.service";
import type { LoginInput, RegisterInput } from "./auth.schema";

type JwtSigner = {
  sign: (payload: { sub: string; email: string }) => Promise<string>;
};

export const authController = {
  async register(body: RegisterInput, jwt: JwtSigner, set: { status?: number | string }) {
    try {
      const tenant = await authService.register(body);
      const token = await jwt.sign({ sub: tenant.id, email: tenant.email });
      set.status = 201;
      return { tenant, token };
    } catch (err) {
      if (err instanceof Error && err.message === "EMAIL_ALREADY_EXISTS") {
        set.status = 409;
        return { error: "Email already registered" };
      }
      throw err;
    }
  },

  async login(body: LoginInput, jwt: JwtSigner, set: { status?: number | string }) {
    try {
      const tenant = await authService.login(body);
      const token = await jwt.sign({ sub: tenant.id, email: tenant.email });
      return { tenant, token };
    } catch (err) {
      if (err instanceof Error && err.message === "INVALID_CREDENTIALS") {
        set.status = 401;
        return { error: "Invalid email or password" };
      }
      throw err;
    }
  },

  async me(tenantId: string, set: { status?: number | string }) {
    try {
      const tenant = await authService.getProfile(tenantId);
      return { tenant };
    } catch (err) {
      if (err instanceof Error && err.message === "TENANT_NOT_FOUND") {
        set.status = 404;
        return { error: "Tenant not found" };
      }
      throw err;
    }
  },
};
