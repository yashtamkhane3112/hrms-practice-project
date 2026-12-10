import { cn } from '@shared/utils/cn';

type Status = 'active' | 'inactive' | 'pending' | 'approved' | 'rejected' | 'present' | 'absent' | 'late' | 'half-day';

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={cn('badge', 'status-badge', `status-${status}`, className)}>
      {status}
    </span>
  );
}
