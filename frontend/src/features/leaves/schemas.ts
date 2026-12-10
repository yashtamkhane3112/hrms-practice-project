import { z } from 'zod';

export const leaveFormSchema = z.object({
  employeeId: z.number().int().positive(),
  type: z.enum(['Casual', 'Sick', 'Earned']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  reason: z.string().min(5, 'Reason must be at least 5 characters')
});

export function validateLeaveDates(data: { startDate: string; endDate: string }): string | null {
  if (data.endDate < data.startDate) return 'End date must be on or after start date.';
  return null;
}

export type LeaveFormData = z.infer<typeof leaveFormSchema>;
