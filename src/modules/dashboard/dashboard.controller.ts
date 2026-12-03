import { dashboardService } from "./dashboard.service";

export const dashboardController = {
  summary(tenantId: string, limit?: number) {
    return dashboardService.getSummary(tenantId, limit);
  },
};
