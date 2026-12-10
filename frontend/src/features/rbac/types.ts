export interface PermissionRef {
  id: number;
  key: string;
  description: string;
}

export interface RbacRole {
  id: number;
  name: string;
  description?: string;
  permissions: PermissionRef[];
  userCount: number;
}

export interface RbacPermission extends PermissionRef {
  roleIds: number[];
}

export interface RbacUser {
  id: number;
  email: string;
  name: string;
  employeeId: number | null;
  roles: { id: number; name: string }[];
}

export interface RbacListResponse<T> {
  success: true;
  data: T[];
}

export interface RbacItemResponse<T> {
  success: true;
  data: T;
}

export interface RbacMessageResponse {
  success: true;
  data: { message: string };
}

export interface SetRolePermissionsPayload {
  permissionIds: number[];
}

export interface SetUserRolesPayload {
  roleIds: number[];
}

export interface CreateRbacUserPayload {
  name: string;
  email: string;
  password: string;
  employeeId: number | null;
  roleIds: number[];
}

export interface PermissionAuditEntry {
  id: string;
  roleId: number;
  role: string;
  permissionId: number;
  permissionKey: string;
  previousValue: boolean;
  newValue: boolean;
  timestamp: string;
}
