import { api } from '@services/api';
import type {
  RbacRole,
  RbacPermission,
  RbacUser,
  RbacListResponse,
  RbacItemResponse,
  RbacMessageResponse,
  SetRolePermissionsPayload,
  SetUserRolesPayload,
  CreateRbacUserPayload
} from './types';

export const rbacKeys = {
  all: ['rbac'] as const,
  roles: () => [...rbacKeys.all, 'roles'] as const,
  permissions: () => [...rbacKeys.all, 'permissions'] as const,
  users: () => [...rbacKeys.all, 'users'] as const,
};

export async function fetchRbacRoles(): Promise<RbacListResponse<RbacRole>> {
  const response = await api.get<RbacListResponse<RbacRole>>('/rbac/roles');
  return response.data;
}

export async function fetchRbacPermissions(): Promise<RbacListResponse<RbacPermission>> {
  const response = await api.get<RbacListResponse<RbacPermission>>('/rbac/permissions');
  return response.data;
}

export async function fetchRbacUsers(): Promise<RbacListResponse<RbacUser>> {
  const response = await api.get<RbacListResponse<RbacUser>>('/rbac/users');
  return response.data;
}

export async function createRbacRole(
  data: { name: string; description?: string }
): Promise<RbacItemResponse<RbacRole>> {
  const response = await api.post<RbacItemResponse<RbacRole>>('/rbac/roles', data);
  return response.data;
}

export async function deleteRbacRole(id: number): Promise<RbacMessageResponse> {
  const response = await api.delete<RbacMessageResponse>(`/rbac/roles/${id}`);
  return response.data;
}

export async function createRbacPermission(
  data: { key: string; description?: string }
): Promise<RbacItemResponse<RbacPermission>> {
  const response = await api.post<RbacItemResponse<RbacPermission>>('/rbac/permissions', data);
  return response.data;
}

export async function deleteRbacPermission(id: number): Promise<RbacMessageResponse> {
  const response = await api.delete<RbacMessageResponse>(`/rbac/permissions/${id}`);
  return response.data;
}

export async function setRolePermissions(
  roleId: number,
  payload: SetRolePermissionsPayload
): Promise<RbacItemResponse<{ roleId: number; permissionIds: number[] }>> {
  const response = await api.put<RbacItemResponse<{ roleId: number; permissionIds: number[] }>>(
    `/rbac/roles/${roleId}/permissions`,
    payload
  );
  return response.data;
}

export async function createRbacUser(
  data: CreateRbacUserPayload
): Promise<RbacItemResponse<RbacUser>> {
  const response = await api.post<RbacItemResponse<RbacUser>>('/rbac/users', data);
  return response.data;
}

export async function setUserRoles(
  userId: number,
  payload: SetUserRolesPayload
): Promise<RbacItemResponse<{ userId: number; roleIds: number[] }>> {
  const response = await api.put<RbacItemResponse<{ userId: number; roleIds: number[] }>>(
    `/rbac/users/${userId}/roles`,
    payload
  );
  return response.data;
}
