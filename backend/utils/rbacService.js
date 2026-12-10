import { readData } from './dataStore.js';

export async function resolveUserAccess(userId) {
  const [roles, permissions, userRoles, rolePermissions] = await Promise.all([
    readData('roles'),
    readData('permissions'),
    readData('user_roles'),
    readData('role_permissions')
  ]);

  const roleIds = userRoles.filter(ur => ur.userId === userId).map(ur => ur.roleId);
  const userRolesResolved = roles
    .filter(r => roleIds.includes(r.id))
    .map(r => r.name);

  const grantedPermissionIds = new Set(
    rolePermissions
      .filter(rp => roleIds.includes(rp.roleId))
      .map(rp => rp.permissionId)
  );
  const userPermissions = permissions
    .filter(p => grantedPermissionIds.has(p.id))
    .map(p => p.key);

  return { roles: userRolesResolved, permissions: userPermissions };
}

export async function buildRequestUser(tokenPayload) {
  const { roles, permissions } = await resolveUserAccess(tokenPayload.sub);
  return {
    sub: tokenPayload.sub,
    email: tokenPayload.email,
    role: roles[0] ?? null,
    permissions,
    roles
  };
}
