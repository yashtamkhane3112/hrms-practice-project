import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  rbacKeys,
  fetchRbacRoles,
  fetchRbacPermissions,
  fetchRbacUsers,
  createRbacRole,
  deleteRbacRole,
  createRbacPermission,
  deleteRbacPermission,
  createRbacUser,
  setRolePermissions,
  setUserRoles
} from '../api';
import { useAuth } from '@features/auth/hooks/useAuth';
import { getApiErrorMessage } from '@shared/utils/apiError';
import toast from 'react-hot-toast';
import type { RbacRole, RbacPermission, RbacUser, CreateRbacUserPayload } from '../types';

export function useRbacRoles() {
  return useQuery({
    queryKey: rbacKeys.roles(),
    queryFn: fetchRbacRoles,
  });
}

export function useRbacPermissions() {
  return useQuery({
    queryKey: rbacKeys.permissions(),
    queryFn: fetchRbacPermissions,
  });
}

export function useRbacUsers() {
  return useQuery({
    queryKey: rbacKeys.users(),
    queryFn: fetchRbacUsers,
  });
}

export function useRbacMutations() {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  async function syncAfterGrantChange() {
    await Promise.all([
      refreshUser(),
      queryClient.invalidateQueries({ queryKey: rbacKeys.all }),
    ]);
  }

  const setPermissions = useMutation({
    mutationFn: ({ roleId, permissionIds }: { roleId: number; permissionIds: number[] }) =>
      setRolePermissions(roleId, { permissionIds }),
    onSuccess: async (_data, variables) => {
      await syncAfterGrantChange();
      toast.success(`Permissions updated for role #${variables.roleId}`);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update permissions'));
    },
  });

  const setUserRolesMutation = useMutation({
    mutationFn: ({ userId, roleIds }: { userId: number; roleIds: number[] }) =>
      setUserRoles(userId, { roleIds }),
    onSuccess: async (_data, variables) => {
      await syncAfterGrantChange();
      toast.success(`Roles updated for user #${variables.userId}`);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to update roles'));
    },
  });

  const createUser = useMutation({
    mutationFn: (data: CreateRbacUserPayload) => createRbacUser(data),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: rbacKeys.all });
      toast.success(`User "${data.data.name}" created`);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create user'));
    },
  });

  const createRole = useMutation({
    mutationFn: createRbacRole,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: rbacKeys.roles() });
      toast.success(`Role "${data.data.name}" created`);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create role'));
    },
  });

  const deleteRole = useMutation({
    mutationFn: (id: number) => deleteRbacRole(id),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: rbacKeys.roles() });
      toast.success(data.data.message);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete role'));
    },
  });

  const createPermission = useMutation({
    mutationFn: createRbacPermission,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: rbacKeys.permissions() });
      toast.success(`Permission "${data.data.key}" created`);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to create permission'));
    },
  });

  const deletePermission = useMutation({
    mutationFn: (id: number) => deleteRbacPermission(id),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: rbacKeys.permissions() });
      toast.success(data.data.message);
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Failed to delete permission'));
    },
  });

  return {
    setPermissions,
    setUserRoles: setUserRolesMutation,
    createUser,
    createRole,
    deleteRole,
    createPermission,
    deletePermission,
  };
}

export type { RbacRole, RbacPermission, RbacUser };
