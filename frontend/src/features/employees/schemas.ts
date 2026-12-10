import { z } from 'zod';
import { employeeSchema } from './types';

export const employeeFormSchema = employeeSchema.omit({ id: true }).extend({
  status: z.enum(['active', 'inactive']),
  skills: z.array(z.string()),
});

export const employeeRHFValueSchema = employeeFormSchema.extend({
  skills: z.array(z.object({ value: z.string() })),
});

export const employeeCreateSchema = employeeFormSchema.required({
  name: true,
  email: true,
  departmentId: true,
  designation: true,
  joiningDate: true
});

export const employeeUpdateSchema = employeeFormSchema.partial();

export type EmployeeFormData = z.infer<typeof employeeFormSchema>;
export type EmployeeRHFValueData = z.infer<typeof employeeRHFValueSchema>;
export type EmployeeCreateData = z.infer<typeof employeeCreateSchema>;
export type EmployeeUpdateData = z.infer<typeof employeeUpdateSchema>;
