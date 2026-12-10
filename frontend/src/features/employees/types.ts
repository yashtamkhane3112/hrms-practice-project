import { z } from 'zod';

export const employeeSchema = z.object({
  id: z.number().int().positive().optional(), // Optional for create, required for update
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  departmentId: z.number({ message: 'Department is required' }).int().positive('Department is required'),
  designation: z.string().min(1, 'Designation is required'),
  joiningDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  status: z.enum(['active', 'inactive']).default('active'),
  skills: z.array(z.string()).default([])
});

export type Employee = z.infer<typeof employeeSchema>;

export type EmployeeFormData = Omit<Employee, 'id'> & { id?: number };

export interface EmployeeListResponse {
  success: true;
  data: Employee[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface EmployeeResponse {
  success: true;
  data: Employee;
}

export interface EmployeeDeleteResponse {
  success: true;
  data: { message: string };
}

export interface EmployeeQueryParams {
  q?: string;
  departmentId?: number;
  status?: 'active' | 'inactive';
  page?: number;
  limit?: number;
  sort?: 'name' | 'email' | 'departmentId' | 'designation' | 'joiningDate' | 'status';
  order?: 'asc' | 'desc';
}
