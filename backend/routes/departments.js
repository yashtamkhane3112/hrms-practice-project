import { Router } from 'express';
import { z } from 'zod';
import { readData, writeData, getNextId } from '../utils/dataStore.js';
import { authMiddleware } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { validate, validateQuery } from '../middleware/validation.js';
import { artificialDelay, maybeChaos } from '../utils/delay.js';

const router = Router();

router.use(authMiddleware);
router.use(async (req, res, next) => {
  await artificialDelay();
  maybeChaos();
  next();
});

export const departmentSchema = z.object({
  name: z.string().min(2, 'Department name must be at least 2 characters')
});

const querySchema = z.object({
  sort: z.enum(['id', 'name']).default('id'),
  order: z.enum(['asc', 'desc']).default('asc')
});

async function listDepartmentsWithCounts(sort, order) {
  const [departments, employees] = await Promise.all([
    readData('departments'),
    readData('employees')
  ]);

  const counts = new Map();
  for (const emp of employees) {
    counts.set(emp.departmentId, (counts.get(emp.departmentId) || 0) + 1);
  }

  const data = departments.map(dept => ({
    ...dept,
    employeeCount: counts.get(dept.id) || 0
  }));

  data.sort((a, b) => {
    const aVal = a[sort];
    const bVal = b[sort];
    const cmp = typeof aVal === 'string' && typeof bVal === 'string'
      ? aVal.localeCompare(bVal)
      : (aVal < bVal ? -1 : aVal > bVal ? 1 : 0);
    return order === 'asc' ? cmp : -cmp;
  });

  return data;
}

router.get('/', validateQuery(querySchema), requirePermission('department:view'), async (req, res) => {
  const { sort, order } = req.query;
  const data = await listDepartmentsWithCounts(sort, order);
  res.json({
    success: true,
    data,
    meta: { total: data.length }
  });
});

router.get('/:id', requirePermission('department:view'), async (req, res) => {
  const departments = await readData('departments');
  const department = departments.find(d => d.id === Number(req.params.id));

  if (!department) {
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Department not found' },
      statusCode: 404
    });
  }

  const employees = await readData('employees');
  const employeeCount = employees.filter(e => e.departmentId === department.id).length;

  res.json({ success: true, data: { ...department, employeeCount } });
});

router.post('/', validate(departmentSchema), requirePermission('department:create'), async (req, res) => {
  const departments = await readData('departments');
  const newName = req.body.name.trim();

  const duplicate = departments.find(d => d.name.toLowerCase() === newName.toLowerCase());
  if (duplicate) {
    return res.status(409).json({
      success: false,
      error: { code: 'DUPLICATE_NAME', message: `Department "${newName}" already exists` },
      statusCode: 409
    });
  }

  const newDept = { id: getNextId(departments), name: newName };
  departments.push(newDept);
  await writeData('departments', departments);
  res.status(201).json({ success: true, data: { ...newDept, employeeCount: 0 } });
});

router.patch('/:id', validate(departmentSchema.partial()), requirePermission('department:edit'), async (req, res) => {
  const departments = await readData('departments');
  const id = Number(req.params.id);
  const department = departments.find(d => d.id === id);

  if (!department) {
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Department not found' },
      statusCode: 404
    });
  }

  if (req.body.name !== undefined) {
    const newName = req.body.name.trim();

    const duplicate = departments.find(
      d => d.id !== id && d.name.toLowerCase() === newName.toLowerCase()
    );
    if (duplicate) {
      return res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_NAME', message: `Department "${newName}" already exists` },
        statusCode: 409
      });
    }
    department.name = newName;
  }

  await writeData('departments', departments);

  res.json({ success: true, data: department });
});

router.delete('/:id', requirePermission('department:delete'), async (req, res) => {
  const departments = await readData('departments');
  const id = Number(req.params.id);

  if (!departments.some(d => d.id === id)) {
    return res.status(404).json({
      success: false,
      error: { code: 'NOT_FOUND', message: 'Department not found' },
      statusCode: 404
    });
  }

  const employees = await readData('employees');
  const hasEmployees = employees.some(e => e.departmentId === id);
  if (hasEmployees) {
    return res.status(409).json({
      success: false,
      error: { code: 'HAS_EMPLOYEES', message: 'Cannot delete a department that has employees. Reassign employees first.' },
      statusCode: 409
    });
  }

  const filtered = departments.filter(d => d.id !== id);
  await writeData('departments', filtered);
  res.json({ success: true, data: { message: 'Department deleted successfully' } });
});

export default router;
