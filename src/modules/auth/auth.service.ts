import { authRepository } from "./auth.repository";
import type { LoginInput, RegisterInput } from "./auth.schema";

export const authService = {
  async register(input: RegisterInput) {
    const existing = await authRepository.findByEmail(input.email);
    if (existing) {
      throw new Error("EMAIL_ALREADY_EXISTS");
    }

    const passwordHash = await Bun.password.hash(input.password);
    return authRepository.createTenant({
      name: input.name,
      email: input.email,
      passwordHash,
    });
  },

  async login(input: LoginInput) {
    const tenant = await authRepository.findByEmail(input.email);
    if (!tenant) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const valid = await Bun.password.verify(input.password, tenant.passwordHash);
    if (!valid) {
      throw new Error("INVALID_CREDENTIALS");
    }

    return {
      id: tenant.id,
      name: tenant.name,
      email: tenant.email,
    };
  },

  async getProfile(tenantId: string) {
    const tenant = await authRepository.findById(tenantId);
    if (!tenant) {
      throw new Error("TENANT_NOT_FOUND");
    }
    return tenant;
  },
};
