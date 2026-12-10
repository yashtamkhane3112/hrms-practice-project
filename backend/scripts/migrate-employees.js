import fs from 'fs/promises';
import path from 'path';

const DATA_DIR = path.resolve('data');
const BACKUP_DIR = path.resolve('backups');

async function readJson(filename) {
  const content = await fs.readFile(path.join(DATA_DIR, filename), 'utf-8');
  return JSON.parse(content);
}

async function main() {
  const employees = await readJson('employees.json');
  const departments = await readJson('departments.json');

  const alreadyMigrated = employees.every(e => e.departmentId !== undefined);
  if (alreadyMigrated) {
    console.log(`All ${employees.length} employees already have departmentId. Nothing to do.`);
    return;
  }

  const deptIdByName = new Map(
    departments.map(d => [d.name.toLowerCase(), d.id])
  );

  const migrated = [];
  const errors = [];

  for (const emp of employees) {
    if (emp.departmentId !== undefined) {
      migrated.push({ ...emp });
      continue;
    }
    const id = deptIdByName.get(String(emp.department).toLowerCase());
    if (id === undefined) {
      errors.push(`Employee #${emp.id} (${emp.name}) has unknown department "${emp.department}"`);
      continue;
    }
    const { department, ...rest } = emp; // strip legacy name field
    migrated.push({ ...rest, departmentId: id });
  }

  if (errors.length > 0) {
    console.error('Migration aborted — nothing was written. Fix these and re-run:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }

  await fs.mkdir(BACKUP_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(BACKUP_DIR, `employees-backup-${stamp}.json`);
  await fs.writeFile(backupPath, JSON.stringify(employees, null, 2), 'utf-8');
  console.log(`Backup written: ${backupPath}`);

  await fs.writeFile(path.join(DATA_DIR, 'employees.json'), JSON.stringify(migrated, null, 2), 'utf-8');

  const verifyEmployees = await readJson('employees.json');
  const deptIds = new Set(departments.map(d => d.id));
  let ok = true;
  for (const emp of verifyEmployees) {
    if (typeof emp.departmentId !== 'number' || !deptIds.has(emp.departmentId)) {
      console.error(`VERIFICATION FAILED: employee #${emp.id} has invalid departmentId ${JSON.stringify(emp.departmentId)}`);
      ok = false;
    }
  }
  if (!ok) {
    console.error(`Restore from backup if needed: ${backupPath}`);
    process.exit(1);
  }

  console.log(`Migrated ${verifyEmployees.length}/${employees.length} employees. All departmentIds verified.`);
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
