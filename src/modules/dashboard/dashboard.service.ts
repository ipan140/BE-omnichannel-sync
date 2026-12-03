import { dashboardRepository } from "./dashboard.repository";

export const dashboardService = {
  getSummary(tenantId: string, limit?: number) {
    return dashboardRepository.getSummary(tenantId, limit);
  },
};
