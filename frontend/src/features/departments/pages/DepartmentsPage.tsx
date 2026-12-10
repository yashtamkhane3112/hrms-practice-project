import { useState, useCallback } from 'react';
import { useDepartments, useDepartmentMutations } from '../hooks/useDepartments';
import { DepartmentTable } from '../components/DepartmentTable';
import { DepartmentForm } from '../components/DepartmentForm';
import { Modal } from '@shared/components/Modal';
import { ConfirmationDialog } from '@shared/components/ConfirmationDialog';
import { Button } from '@shared/components/Button';
import { Can } from '@features/auth/components/Can';
import { getApiErrorMessage } from '@shared/utils/apiError';
import type { DepartmentWithCount } from '../types';
import { departmentFormSchema, type DepartmentFormData } from '../schemas';
import toast from 'react-hot-toast';

export function DepartmentsPage() {
  const { data, isLoading, isFetching, error, refetch } = useDepartments({ sort: 'id', order: 'asc' });
  const { create, update, delete: deleteMutation } = useDepartmentMutations();

  const [formOpen, setFormOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState<DepartmentWithCount | null>(null);
  const [deletingDepartment, setDeletingDepartment] = useState<DepartmentWithCount | null>(null);

  const departments = data?.data || [];

  const handleAdd = useCallback(() => {
    setEditingDepartment(null);
    setFormOpen(true);
  }, []);

  const handleEdit = useCallback((dept: DepartmentWithCount) => {
    setEditingDepartment(dept);
    setFormOpen(true);
  }, []);

  const handleDelete = useCallback((dept: DepartmentWithCount) => {
    setDeletingDepartment(dept);
  }, []);

  const handleFormSubmit = useCallback(async (data: DepartmentFormData) => {
    try {
      if (editingDepartment) {
        await update.mutateAsync({ id: editingDepartment.id!, data });
      } else {
        await create.mutateAsync(departmentFormSchema.required({ name: true }).parse(data));
      }
      setFormOpen(false);
      setEditingDepartment(null);
    } catch {
    }
  }, [editingDepartment, create, update]);

  const confirmDelete = useCallback(async () => {
    if (!deletingDepartment) return;
    if (deletingDepartment.employeeCount > 0) {
      toast.error(`Cannot delete "${deletingDepartment.name}" — ${deletingDepartment.employeeCount} employee(s) still assigned.`);
      setDeletingDepartment(null);
      return;
    }
    try {
      await deleteMutation.mutateAsync(deletingDepartment.id!);
      setDeletingDepartment(null);
    } catch {
    }
  }, [deletingDepartment, deleteMutation]);

  if (error) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Departments</h1>
          <p className="page-subtitle">Manage departments</p>
        </header>
        <div className="error-state" role="alert">
          <h2>Failed to load departments</h2>
          <p>{getApiErrorMessage(error, 'Unknown error')}</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <div className="header-left">
          <h1>Departments</h1>
          <p className="page-subtitle">Manage departments</p>
        </div>
        <div className="header-right">
          <Can permission="department:create">
            <Button onClick={handleAdd}>+ Add Department</Button>
          </Can>
        </div>
      </header>

      <div className="results-info">
        Showing {departments.length} department{departments.length !== 1 ? 's' : ''}
      </div>

      <DepartmentTable
        departments={departments}
        isLoading={isLoading}
        isFetching={isFetching}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <Modal
        open={formOpen}
        title={editingDepartment ? 'Edit Department' : 'Add Department'}
        onClose={() => { setFormOpen(false); setEditingDepartment(null); }}
        size="sm"
      >
        <DepartmentForm
          initialData={editingDepartment ? { name: editingDepartment.name } : undefined}
          onSubmit={handleFormSubmit}
          onCancel={() => { setFormOpen(false); setEditingDepartment(null); }}
          isSubmitting={create.isPending || update.isPending}
          submitLabel={editingDepartment ? 'Update' : 'Add'}
        />
      </Modal>

      <ConfirmationDialog
        open={!!deletingDepartment}
        message={`Delete department "${deletingDepartment?.name ?? ''}"? This cannot be undone.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingDepartment(null)}
        confirmLabel="Delete"
        confirmVariant="danger"
      />
    </div>
  );
}
