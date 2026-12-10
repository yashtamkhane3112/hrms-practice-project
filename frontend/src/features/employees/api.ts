import { api } from '@services/api';
import type { Employee, EmployeeListResponse, EmployeeResponse, EmployeeQueryParams } from './types';

export const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (params: EmployeeQueryParams) => [...employeeKeys.lists(), params] as const,
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: number) => [...employeeKeys.details(), id] as const,
};

export async function fetchEmployees(params: EmployeeQueryParams = {}): Promise<EmployeeListResponse> {
  const response = await api.get<EmployeeListResponse>('/employees', { params });
  return response.data;
}

export async function fetchEmployee(id: number): Promise<EmployeeResponse> {
  const response = await api.get<EmployeeResponse>(`/employees/${id}`);
  return response.data;
}

export async function createEmployee(data: Omit<Employee, 'id'>): Promise<EmployeeResponse> {
  const response = await api.post<EmployeeResponse>('/employees', data);
  return response.data;
}

export async function updateEmployee(id: number, data: Partial<Employee>): Promise<EmployeeResponse> {
  const response = await api.patch<EmployeeResponse>(`/employees/${id}`, data);
  return response.data;
}

export async function deleteEmployee(id: number): Promise<{ success: true; data: { message: string } }> {
  const response = await api.delete(`/employees/${id}`);
  return response.data;
}
