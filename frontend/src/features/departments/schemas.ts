import { z } from 'zod';
import { departmentSchema } from './types';

export const departmentFormSchema = departmentSchema.omit({ id: true });

export const departmentCreateSchema = departmentFormSchema.required({ name: true });

export const departmentUpdateSchema = departmentFormSchema.partial();

export type DepartmentFormData = z.infer<typeof departmentFormSchema>;
export type DepartmentCreateData = z.infer<typeof departmentCreateSchema>;
export type DepartmentUpdateData = z.infer<typeof departmentUpdateSchema>;
