import { z } from 'zod';

export const departmentSchema = z.object({
  id: z.number().int().positive().optional(), // Optional for create, present in responses
  name: z.string().min(2, 'Department name must be at least 2 characters')
});

export type Department = z.infer<typeof departmentSchema>;

export interface DepartmentWithCount extends Department {
  employeeCount: number;
}

export interface DepartmentListResponse {
  success: true;
  data: DepartmentWithCount[];
  meta: { total: number };
}

export interface DepartmentResponse {
  success: true;
  data: DepartmentWithCount;
}

export interface DepartmentDeleteResponse {
  success: true;
  data: { message: string };
}

export interface DepartmentQueryParams {
  sort?: 'id' | 'name';
  order?: 'asc' | 'desc';
}
