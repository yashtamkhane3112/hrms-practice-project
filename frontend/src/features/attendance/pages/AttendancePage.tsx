import { useState, useCallback } from 'react';
import { useAttendance, useAttendanceCreate } from '../hooks/useAttendance';
import { AttendanceTable } from '../components/AttendanceTable';
import { AttendanceForm } from '../components/AttendanceForm';
import { Button } from '@shared/components/Button';
import { Input } from '@shared/components/Input';
import { Pagination } from '@shared/components/Pagination';
import { Card } from '@shared/components/Card';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';
import { Modal } from '@shared/components/Modal';
import { Can } from '@features/auth/components/Can';
import { getApiErrorMessage } from '@shared/utils/apiError';
import type { AttendanceQueryParams, AttendanceFormData } from '../types';

export function AttendancePage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<AttendanceQueryParams>({
    page,
    limit: 20
  });
  const [createOpen, setCreateOpen] = useState(false);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch
  } = useAttendance(filters);
  const create = useAttendanceCreate();

  const records = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(filters.status || filters.dateFrom || filters.dateTo);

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

  const handleCreate = useCallback(
    async (data: AttendanceFormData) => {
      try {
        await create.mutateAsync(data);
        setCreateOpen(false);
      } catch {
      }
    },
    [create]
  );

  if (isLoading) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Attendance</h1>
          <p className="page-subtitle">Track employee attendance</p>
        </header>
        <div className="loading-placeholder">
          <LoadingSpinner size="lg" />
          <p>Loading attendance…</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Attendance</h1>
          <p className="page-subtitle">Track employee attendance</p>
        </header>
        <div className="error-state" role="alert">
          <h2>Failed to load attendance</h2>
          <p>{getApiErrorMessage(error, 'Unknown error')}</p>
          <Button onClick={() => refetch()}>Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Attendance</h1>
        <p className="page-subtitle">
          Track employee clock-in / clock-out records.
        </p>
      </header>

      <Can permission="attendance:edit" fallback={<div className="toolbar-empty" />}>
        <div className="toolbar">
          <Button
            size="sm"
            onClick={() => setCreateOpen(true)}
            disabled={create.isPending}
          >
            {create.isPending ? <LoadingSpinner size="sm" /> : 'Record Attendance'}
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
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="half-day">Half-day</option>
            </select>
          </div>
          <div className="filter-group">
            <label>From</label>
            <Input
              type="date"
              aria-label="Attendance from date"
              value={filters.dateFrom ?? ''}
              onChange={e => handleFilterChange('dateFrom', e.target.value)}
            />
          </div>
          <div className="filter-group">
            <label>To</label>
            <Input
              type="date"
              aria-label="Attendance to date"
              value={filters.dateTo ?? ''}
              onChange={e => handleFilterChange('dateTo', e.target.value)}
            />
          </div>
        </div>
      </Card>

      <AttendanceTable
        records={records}
        isLoading={isLoading}
        isFetching={isFetching}
        emptyMessage={
          records.length === 0 && hasFilters
            ? 'No attendance records match your filters.'
            : 'No attendance records found.'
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
        open={createOpen}
        title="Record Attendance"
        onClose={() => setCreateOpen(false)}
      >
        <AttendanceForm
          onSubmit={handleCreate}
          onCancel={() => setCreateOpen(false)}
          isSubmitting={create.isPending}
        />
      </Modal>
    </div>
  );
}
