import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.resolve('data');
const BACKUP_DIR = path.resolve('backups');

async function readJson(filename) {
  const content = await fs.readFile(path.join(DATA_DIR, filename), 'utf-8');
  return JSON.parse(content);
}

async function main() {
  const users = await readJson('users.json');

  const alreadyMigrated = users.every(u => u.permissions === undefined && u.role === undefined);
  if (alreadyMigrated) {
    console.log(`All ${users.length} users already normalized. Nothing to do.`);
    return;
  }

  const permissionKeys = [...new Set(users.flatMap(u => u.permissions))].sort();
  const roleNames = [...new Set(users.map(u => u.role))].sort();

  const permissions = permissionKeys.map((key, i) => ({
    id: i + 1,
    key,
    description: key // human-readable description filled from catalog below
  }));

  const roleDescriptions = {
    admin: 'Full administrative access to all HRMS resources',
    manager: 'Team-facing access: view employees, manage leave approvals, view attendance',
    employee: 'Self-service access: own profile, own leave, own attendance'
  };
  const roles = roleNames.map((name, i) => ({
    id: i + 1,
    name,
    description: roleDescriptions[name] ?? `Role: ${name}`
  }));

  const userRoles = [];
  const rolePermissions = [];
  const roleIdByName = new Map(roles.map(r => [r.name, r.id]));
  const permissionIdByKey = new Map(permissions.map(p => [p.key, p.id]));

  for (const user of users) {
    const roleId = roleIdByName.get(user.role);
    if (roleId === undefined) {
      console.error(`User #${user.id} has unknown role "${user.role}" — aborting.`);
      process.exit(1);
    }
    if (!userRoles.some(ur => ur.userId === user.id && ur.roleId === roleId)) {
      userRoles.push({ userId: user.id, roleId });
    }
    for (const key of user.permissions) {
      const permissionId = permissionIdByKey.get(key);
      if (permissionId === undefined) {
        console.error(`User #${user.id} has unknown permission "${key}" — aborting.`);
        process.exit(1);
      }
      const row = { roleId, permissionId };
      if (!rolePermissions.some(rp => rp.roleId === roleId && rp.permissionId === permissionId)) {
        rolePermissions.push(row);
      }
    }
  }

  const migratedUsers = users.map(({ role, permissions: _p, ...rest }) => rest);

  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(BACKUP_DIR, `users-backup-${stamp}.json`);
  await fs.writeFile(backupPath, JSON.stringify(users, null, 2), 'utf-8');
  console.log(`Backup written: ${backupPath}`);

  await fs.writeFile(path.join(DATA_DIR, 'roles.json'), JSON.stringify(roles, null, 2), 'utf-8');
  await fs.writeFile(path.join(DATA_DIR, 'permissions.json'), JSON.stringify(permissions, null, 2), 'utf-8');
  await fs.writeFile(path.join(DATA_DIR, 'user_roles.json'), JSON.stringify(userRoles, null, 2), 'utf-8');
  await fs.writeFile(path.join(DATA_DIR, 'role_permissions.json'), JSON.stringify(rolePermissions, null, 2), 'utf-8');
  await fs.writeFile(path.join(DATA_DIR, 'users.json'), JSON.stringify(migratedUsers, null, 2), 'utf-8');

  const [vRoles, vPermissions, vUserRoles, vRolePerms] = await Promise.all([
    readJson('roles.json'), readJson('permissions.json'),
    readJson('user_roles.json'), readJson('role_permissions.json')
  ]);
  const permsById = new Map(vPermissions.map(p => [p.id, p.key]));
  const rolePermsByRole = new Map();
  for (const rp of vRolePerms) {
    if (!rolePermsByRole.has(rp.roleId)) rolePermsByRole.set(rp.roleId, []);
    rolePermsByRole.get(rp.roleId).push(permsById.get(rp.permissionId));
  }
  const roleNameById = new Map(vRoles.map(r => [r.id, r.name]));

  let ok = true;
  for (const original of users) {
    const assignedRoleIds = vUserRoles.filter(ur => ur.userId === original.id).map(ur => ur.roleId);
    const resolvedRole = roleNameById.get(assignedRoleIds[0]);
    const resolvedPerms = assignedRoleIds.flatMap(rid => rolePermsByRole.get(rid) ?? []).sort().join(',');
    const expectedPerms = [...original.permissions].sort().join(',');
    if (resolvedRole !== original.role || resolvedPerms !== expectedPerms) {
      console.error(`VERIFICATION FAILED for user #${original.id}: role=${resolvedRole}, perms=${resolvedPerms}`);
      ok = false;
    }
  }
  if (!ok) {
    console.error(`Restore from backup if needed: ${backupPath}`);
    process.exit(1);
  }

  console.log(`Migrated ${users.length} users, ${roles.length} roles, ${permissions.length} permissions.`);
  console.log(`user_roles rows: ${userRoles.length}, role_permissions rows: ${rolePermissions.length}. All verified.`);
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
