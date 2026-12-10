import { api } from '@services/api';
import type {
  Department,
  DepartmentWithCount,
  DepartmentListResponse,
  DepartmentResponse,
  DepartmentDeleteResponse,
  DepartmentQueryParams
} from './types';

export const departmentKeys = {
  all: ['departments'] as const,
  lists: () => [...departmentKeys.all, 'list'] as const,
  list: (params: DepartmentQueryParams) => [...departmentKeys.lists(), params] as const,
  details: () => [...departmentKeys.all, 'detail'] as const,
  detail: (id: number) => [...departmentKeys.details(), id] as const,
};

export async function fetchDepartments(params: DepartmentQueryParams = {}): Promise<DepartmentListResponse> {
  const response = await api.get<DepartmentListResponse>('/departments', { params });
  return response.data;
}

export async function fetchDepartment(id: number): Promise<DepartmentResponse> {
  const response = await api.get<DepartmentResponse>(`/departments/${id}`);
  return response.data;
}

export async function createDepartment(data: Omit<Department, 'id'>): Promise<DepartmentResponse> {
  const response = await api.post<DepartmentResponse>('/departments', data);
  return response.data;
}

export async function updateDepartment(id: number, data: Partial<Department>): Promise<DepartmentResponse> {
  const response = await api.patch<DepartmentResponse>(`/departments/${id}`, data);
  return response.data;
}

export async function deleteDepartment(id: number): Promise<DepartmentDeleteResponse> {
  const response = await api.delete<DepartmentDeleteResponse>(`/departments/${id}`);
  return response.data;
}

export type { DepartmentWithCount };
