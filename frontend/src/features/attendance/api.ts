import { api } from '@services/api';
import type {
  AttendanceListResponse,
  AttendanceResponse,
  AttendanceQueryParams,
  AttendanceFormData
} from './types';

export const attendanceKeys = {
  all: ['attendance'] as const,
  lists: () => [...attendanceKeys.all, 'list'] as const,
  list: (params: AttendanceQueryParams) =>
    [...attendanceKeys.lists(), params] as const,
  details: () => [...attendanceKeys.all, 'detail'] as const,
  detail: (id: number) => [...attendanceKeys.details(), id] as const,
};

export async function fetchAttendance(
  params: AttendanceQueryParams = {}
): Promise<AttendanceListResponse> {
  const response = await api.get<AttendanceListResponse>('/attendance', {
    params
  });
  return response.data;
}

export async function fetchAttendanceRecord(
  id: number
): Promise<AttendanceResponse> {
  const response = await api.get<AttendanceResponse>(`/attendance/${id}`);
  return response.data;
}

export async function createAttendance(
  data: AttendanceFormData
): Promise<AttendanceResponse> {
  const response = await api.post<AttendanceResponse>('/attendance', data);
  return response.data;
}
