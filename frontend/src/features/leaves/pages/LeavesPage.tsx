import { useState, useCallback } from 'react';
import { useLeaves, useLeavesMutations } from '../hooks/useLeaves';
import { LeavesTable } from '../components/LeavesTable';
import { LeaveForm } from '../components/LeaveForm';
import { Button } from '@shared/components/Button';
import { Pagination } from '@shared/components/Pagination';
import { Card } from '@shared/components/Card';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';
import { Modal } from '@shared/components/Modal';
import { Can } from '@features/auth/components/Can';
import { getApiErrorMessage } from '@shared/utils/apiError';
import type { LeaveQueryParams, LeaveFormData } from '../types';

export function LeavesPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<LeaveQueryParams>({ page, limit: 20 });
  const [applyOpen, setApplyOpen] = useState(false);

  const { data, isLoading, isFetching, error, refetch } = useLeaves(filters);
  const { create, updateStatus } = useLeavesMutations();

  const records = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(filters.status || filters.type);
  const approvingId = updateStatus.isPending
    ? updateStatus.variables?.id ?? null
    : null;

  const setPageAndFilter = useCallback(
    (nextPage: number) => {
      setPage(nextPage);
      setFilters(prev => ({ ...prev, page: nextPage }));
    },
    []
  );

  const handleFilterChange = useCallback((key: string, value: string) => {
    setPage(1);
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: 1
    }));
  }, []);

  const handleApply = useCallback(
    async (data: LeaveFormData) => {
      try {
        await create.mutateAsync(data);
        setApplyOpen(false);
      } catch {
      }
    },
    [create]
  );

  const handleApprove = useCallback(
    (id: number) => {
      updateStatus.mutate({ id, payload: { status: 'approved' } });
    },
    [updateStatus]
  );

  const handleReject = useCallback(
    (id: number) => {
      updateStatus.mutate({ id, payload: { status: 'rejected' } });
    },
    [updateStatus]
  );

  if (isLoading) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Leaves</h1>
          <p className="page-subtitle">Manage leave requests</p>
        </header>
        <div className="loading-placeholder">
          <LoadingSpinner size="lg" />
          <p>Loading leave requests…</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Leaves</h1>
          <p className="page-subtitle">Manage leave requests</p>
        </header>
        <div className="error-state" role="alert">
          <h2>Failed to load leave requests</h2>
          <p>{getApiErrorMessage(error, 'Unknown error')}</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Leaves</h1>
        <p className="page-subtitle">Track and manage employee leave requests.</p>
      </header>

      <Can permission="leave:apply" fallback={<div className="toolbar-empty" />}>
        <div className="toolbar">
          <Button
            size="sm"
            onClick={() => setApplyOpen(true)}
            disabled={create.isPending}
          >
            {create.isPending ? <LoadingSpinner size="sm" /> : 'Apply for Leave'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => void refetch()}>
            Refresh
          </Button>
        </div>
      </Can>

      <Card className="filter-card">
        <div className="filter-row">
          <div className="filter-group">
            <label>Status</label>
            <select
              value={filters.status ?? ''}
              onChange={e => handleFilterChange('status', e.target.value)}
              className="form-select"
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Type</label>
            <select
              value={filters.type ?? ''}
              onChange={e => handleFilterChange('type', e.target.value)}
              className="form-select"
            >
              <option value="">All</option>
              <option value="Casual">Casual</option>
              <option value="Sick">Sick</option>
              <option value="Earned">Earned</option>
            </select>
          </div>
        </div>
      </Card>

      <LeavesTable
        records={records}
        isLoading={isLoading}
        isFetching={isFetching}
        onApprove={handleApprove}
        onReject={handleReject}
        approvingId={approvingId}
        emptyMessage={
          records.length === 0 && hasFilters
            ? 'No leave requests match your filters.'
            : 'No leave requests found.'
        }
      />

      <Pagination
        currentPage={page}
        totalPages={meta?.totalPages ?? 1}
        totalItems={meta?.total ?? 0}
        onPageChange={setPageAndFilter}
        isLoading={isFetching}
      />

      <Modal
        open={applyOpen}
        title="Apply for Leave"
        onClose={() => setApplyOpen(false)}
      >
        <LeaveForm
          onSubmit={handleApply}
          onCancel={() => setApplyOpen(false)}
          isSubmitting={create.isPending}
        />
      </Modal>
    </div>
  );
}
