import { readData } from '../utils/dataStore.js';

export function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        statusCode: 401
      });
    }

    const userPermissions = req.user.permissions || [];
    const hasPermission = userPermissions.includes(permission) ||
      userPermissions.includes('*') ||
      (permission.includes(':') && userPermissions.includes(permission.split(':')[0] + ':*'));

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: `Permission required: ${permission}` },
        statusCode: 403
      });
    }

    next();
  };
}

export function requireScopedPermission(permission) {
  return async (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        statusCode: 401
      });
    }

    const perms = req.user.permissions || [];
    const hasFull = perms.includes(permission) || perms.includes('*') ||
      (permission.includes(':') && perms.includes(permission.split(':')[0] + ':*'));
    if (hasFull) {
      return next();
    }

    const ownVariant = `${permission}:own`;
    if (!perms.includes(ownVariant)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: `Permission required: ${permission}` },
        statusCode: 403
      });
    }

    const users = await readData('users');
    const user = users.find(u => u.id === req.user.sub);
    if (!user || user.employeeId == null) {
      return res.status(403).json({
        success: false,
        error: { code: 'NO_OWNED_RECORD', message: 'Account is not linked to an employee record' },
        statusCode: 403
      });
    }

    req.ownScope = { employeeId: user.employeeId };
    next();
  };
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
        statusCode: 401
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { code: 'FORBIDDEN', message: `Role required: ${roles.join(' or ')}` },
        statusCode: 403
      });
    }

    next();
  };
}
