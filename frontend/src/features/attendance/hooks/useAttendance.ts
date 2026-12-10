import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  attendanceKeys,
  fetchAttendance,
  createAttendance
} from '../api';
import type { AttendanceQueryParams, AttendanceFormData } from '../types';
import { getApiErrorMessage } from '@shared/utils/apiError';
import toast from 'react-hot-toast';

export function useAttendance(params: AttendanceQueryParams = {}) {
  return useQuery({
    queryKey: attendanceKeys.list(params),
    queryFn: () => fetchAttendance(params),
    staleTime: 1000 * 60 * 1,
    refetchOnWindowFocus: true
  });
}

export function useAttendanceCreate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AttendanceFormData) => createAttendance(data),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: attendanceKeys.all });
      toast.success(
        `Attendance recorded for employee #${variables.employeeId}`
      );
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to record attendance'));
    }
  });
}
