import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { employeeKeys, fetchEmployees, fetchEmployee, createEmployee, updateEmployee, deleteEmployee } from '../api';
import type { Employee, EmployeeListResponse, EmployeeQueryParams, EmployeeResponse } from '../types';
import { getApiErrorMessage } from '@shared/utils/apiError';
import toast from 'react-hot-toast';

export function useEmployees(params: EmployeeQueryParams = {}) {
  return useQuery({
    queryKey: employeeKeys.list(params),
    queryFn: () => fetchEmployees(params),
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    gcTime: 1000 * 60 * 10,
  });
}

export function useEmployee(id: number | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(id!),
    queryFn: () => fetchEmployee(id!),
    enabled: !!id && id > 0,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
}

export function useEmployeeMutations() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: Omit<Employee, 'id'>) => createEmployee(data),
    onMutate: async (newEmployee) => {
      await queryClient.cancelQueries({ queryKey: employeeKeys.lists() });

      const previousEmployees = queryClient.getQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() }
      );

      queryClient.setQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() },
        (old) => {
          if (!old) return old;
          const tempId = Date.now(); // Temporary ID until server responds
          return {
            ...old,
            data: [{ ...newEmployee, id: tempId }, ...old.data],
            meta: { ...old.meta, total: old.meta.total + 1 }
          };
        }
      );

      return { previousEmployees };
    },
    onError: (error, _variables, context) => {
      context?.previousEmployees?.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
      toast.error(getApiErrorMessage(error, 'Failed to create employee'));
    },
    onSuccess: (_response) => {
      toast.success('Employee created successfully');
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Employee> }) => updateEmployee(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: employeeKeys.lists() });
      await queryClient.cancelQueries({ queryKey: employeeKeys.detail(id) });

      const previousLists = queryClient.getQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() }
      );
      const previousDetail = queryClient.getQueryData(employeeKeys.detail(id));

      queryClient.setQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.map((emp) => (emp.id === id ? { ...emp, ...data } : emp))
          };
        }
      );

      queryClient.setQueryData(employeeKeys.detail(id), (old: EmployeeResponse | undefined) => {
        if (!old) return old;
        return { ...old, data: { ...old.data, ...data } };
      });

      return { previousLists, previousDetail };
    },
    onError: (error, variables, context) => {
      context?.previousLists?.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
      if (context?.previousDetail) {
        queryClient.setQueryData(employeeKeys.detail(variables.id), context.previousDetail);
      }
      toast.error(getApiErrorMessage(error, 'Failed to update employee'));
    },
    onSuccess: () => {
      toast.success('Employee updated successfully');
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
      queryClient.invalidateQueries({ queryKey: employeeKeys.detail(variables.id) });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEmployee(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: employeeKeys.lists() });

      const previousLists = queryClient.getQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() }
      );

      queryClient.setQueriesData<Pick<EmployeeListResponse, 'data' | 'meta'>>(
        { queryKey: employeeKeys.lists() },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            data: old.data.filter((emp) => emp.id !== id),
            meta: { ...old.meta, total: old.meta.total - 1 }
          };
        }
      );

      return { previousLists };
    },
    onError: (error, _variables, context) => {
      context?.previousLists?.forEach(([key, value]) => {
        queryClient.setQueryData(key, value);
      });
      toast.error(getApiErrorMessage(error, 'Failed to delete employee'));
    },
    onSuccess: () => {
      toast.success('Employee deleted successfully');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
  });

  return {
    create: createMutation,
    update: updateMutation,
    delete: deleteMutation,
  };
}
