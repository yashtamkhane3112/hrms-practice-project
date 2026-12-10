export interface LeaveRecord {
  id: number;
  employeeId: number;
  type: 'Casual' | 'Sick' | 'Earned';
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  employeeName: string; // enriched by server
}

export type LeaveType = LeaveRecord['type'];
export type LeaveStatus = LeaveRecord['status'];

export interface LeaveListResponse {
  success: true;
  data: LeaveRecord[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface LeaveResponse {
  success: true;
  data: LeaveRecord;
}

export interface LeaveFormData {
  employeeId: number;
  type: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LeaveQueryParams {
  employeeId?: number;
  status?: LeaveStatus;
  type?: LeaveType;
  page?: number;
  limit?: number;
  sort?: 'startDate' | 'employeeId' | 'type' | 'status';
  order?: 'asc' | 'desc';
}
