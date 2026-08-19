import { apiClient } from './apiClient';
import { DashboardStats } from '../types';

export const dashboardService = {
  /**
   * Retrieves summary statistics, account distribution breakdown, recent activity, and cashflow volume
   */
  getStats: async (): Promise<DashboardStats> => {
    return apiClient.get<DashboardStats>('/api/dashboard/stats');
  },
};
