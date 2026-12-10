import { z } from 'zod';

export const rbacRoleFormSchema = z.object({
  name: z.string().min(2, 'Role name must be at least 2 characters').max(50, 'Max 50 characters'),
  description: z.string().max(200, 'Max 200 characters').optional()
});

export const rbacPermissionFormSchema = z.object({
  key: z
    .string()
    .regex(/^[a-z]+(:[a-z*]+)+$/, 'Use the form "resource:action", e.g. "report:export"'),
  description: z.string().max(200, 'Max 200 characters').optional()
});

export type RbacRoleFormData = z.infer<typeof rbacRoleFormSchema>;
export type RbacPermissionFormData = z.infer<typeof rbacPermissionFormSchema>;
