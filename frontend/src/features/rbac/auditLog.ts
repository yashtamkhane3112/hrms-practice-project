import type { PermissionAuditEntry } from './types';

export const PERMISSION_AUDIT_STORAGE_KEY = 'rbac-permission-audit-logs';

export function readPermissionAuditLogs(): PermissionAuditEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PERMISSION_AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PermissionAuditEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendPermissionAuditLogs(
  newEntries: PermissionAuditEntry[]
): PermissionAuditEntry[] {
  const merged = [...newEntries, ...readPermissionAuditLogs()];
  try {
    window.localStorage.setItem(PERMISSION_AUDIT_STORAGE_KEY, JSON.stringify(merged));
  } catch {
  }
  return merged;
}
