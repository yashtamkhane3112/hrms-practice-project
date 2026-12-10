import { useQuery } from '@tanstack/react-query';
import { dashboardKeys, fetchDashboardStats } from '../api';
import type { DashboardStats } from '../types';

export function useDashboardStats() {
  return useQuery({
    queryKey: dashboardKeys.stats(),
    queryFn: fetchDashboardStats,
    staleTime: 1000 * 60 * 1,
    refetchOnWindowFocus: true
  });
}

export type { DashboardStats };
