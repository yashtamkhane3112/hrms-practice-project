import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  departmentKeys,
  fetchDepartments,
  fetchDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment
} from '../api';
import type { Department, DepartmentQueryParams, DepartmentResponse } from '../types';
import { getApiErrorMessage } from '@shared/utils/apiError';
import toast from 'react-hot-toast';

export function useDepartments(params: DepartmentQueryParams = {}) {
  return useQuery({
    queryKey: departmentKeys.list(params),
    queryFn: () => fetchDepartments(params),
    staleTime: 1000 * 60 * 10,
    refetchOnWindowFocus: false,
    gcTime: 1000 * 60 * 30,
  });
}

export function useDepartment(id: number | undefined) {
  return useQuery({
    queryKey: departmentKeys.detail(id!),
    queryFn: () => fetchDepartment(id!),
    enabled: !!id && id > 0,
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 30,
  });
}

export function useDepartmentMutations() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: Omit<Department, 'id'>) => createDepartment(data),
    onMutate: async (newDept) => {
      await queryClient.cancelQueries({ queryKey: departmentKeys.lists() });

      const previousLists = queryClient.getQueriesData({ queryKey: departmentKeys.lists() });

      queryClient.setQueriesData<{ data: { id: number; name: string; employeeCount: number }[]; meta: { total: number } }>(
        { queryKey: departmentKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: [...old.data, { id: -Date.now(), name: newDept.name, employeeCount: 0 }],
            meta: { ...old.meta, total: old.meta.total + 1 }
          };
        }
      );

      return { previousLists };
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        for (const [key, value] of context.previousLists) {
          queryClient.setQueryData(key, value);
        }
      }
      toast.error(getApiErrorMessage(error, 'Failed to create department'));
    },
    onSuccess: () => {
      toast.success('Department created successfully');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Department> }) => updateDepartment(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: departmentKeys.all });

      const previousLists = queryClient.getQueriesData({ queryKey: departmentKeys.lists() });
      const previousDetail = queryClient.getQueryData<DepartmentResponse>(departmentKeys.detail(id));

      queryClient.setQueriesData<{ data: { id: number; name: string; employeeCount: number }[]; meta: { total: number } }>(
        { queryKey: departmentKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((d) => (d.id === id ? { ...d, ...data } : d))
          };
        }
      );

      queryClient.setQueryData(departmentKeys.detail(id), (old: typeof previousDetail) => {
        if (!old) return old;
        return { ...old, data: { ...old.data, ...data } };
      });

      return { previousLists, previousDetail };
    },
    onError: (error, variables, context) => {
      if (context?.previousLists) {
        for (const [key, value] of context.previousLists) {
          queryClient.setQueryData(key, value);
        }
      }
      if (context?.previousDetail) {
        queryClient.setQueryData(departmentKeys.detail(variables.id), context.previousDetail);
      }
      toast.error(getApiErrorMessage(error, 'Failed to update department'));
    },
    onSuccess: () => {
      toast.success('Department updated successfully');
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
      queryClient.invalidateQueries({ queryKey: departmentKeys.detail(variables.id) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteDepartment(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: departmentKeys.lists() });

      const previousLists = queryClient.getQueriesData({ queryKey: departmentKeys.lists() });

      queryClient.setQueriesData<{ data: { id: number; name: string; employeeCount: number }[]; meta: { total: number } }>(
        { queryKey: departmentKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.filter((d) => d.id !== id),
            meta: { ...old.meta, total: old.meta.total - 1 }
          };
        }
      );

      return { previousLists };
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        for (const [key, value] of context.previousLists) {
          queryClient.setQueryData(key, value);
        }
      }
      toast.error(getApiErrorMessage(error, 'Failed to delete department'));
    },
    onSuccess: () => {
      toast.success('Department deleted successfully');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all });
    },
  });

  return {
    create: createMutation,
    update: updateMutation,
    delete: deleteMutation,
  };
}
