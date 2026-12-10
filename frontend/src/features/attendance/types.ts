export interface AttendanceRecord {
  id: number;
  employeeId: number;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent' | 'late' | 'half-day';
  checkIn?: string; // HH:MM
  checkOut?: string; // HH:MM
  employeeName: string; // enriched by server
  hours: number; // computed by server
}

export type AttendanceStatus = AttendanceRecord['status'];

export interface AttendanceListResponse {
  success: true;
  data: AttendanceRecord[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AttendanceResponse {
  success: true;
  data: AttendanceRecord;
}

export interface AttendanceFormData {
  employeeId: number;
  date: string;
  status: AttendanceStatus;
  checkIn?: string;
  checkOut?: string;
}

export interface AttendanceQueryParams {
  employeeId?: number;
  status?: AttendanceStatus;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sort?: 'date' | 'employeeId' | 'status';
  order?: 'asc' | 'desc';
}
