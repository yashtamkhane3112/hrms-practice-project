export interface RecentEmployee {
  id: number;
  name: string;
  department: string | null;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  onLeave: number;
  departments: number;
  presentToday: number;
  recent: RecentEmployee[];
}

export interface DashboardStatsResponse {
  success: true;
  data: DashboardStats;
}
