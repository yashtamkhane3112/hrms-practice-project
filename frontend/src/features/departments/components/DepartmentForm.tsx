import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useId } from 'react';
import { Button } from '@shared/components/Button';
import { LoadingSpinner } from '@shared/components/LoadingSpinner';
import type { DepartmentFormData } from '../schemas';
import { departmentFormSchema } from '../schemas';

interface DepartmentFormProps {
  initialData?: DepartmentFormData;
  onSubmit: (data: DepartmentFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  submitLabel?: string;
}

export function DepartmentForm({ initialData, onSubmit, onCancel, isSubmitting, submitLabel = 'Save' }: DepartmentFormProps) {
  const formId = useId();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentFormSchema),
    defaultValues: initialData || { name: '' },
    mode: 'onBlur'
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="employee-form">
      <div className="form-group">
        <label htmlFor={`${formId}-name`}>Department Name *</label>
        <input
          id={`${formId}-name`}
          type="text"
          className="form-input"
          placeholder="e.g., Marketing"
          autoComplete="off"
          disabled={isSubmitting}
          {...register('name')}
          aria-invalid={!!errors.name}
        />
        {errors.name && <span className="err" role="alert">{errors.name.message}</span>}
      </div>

      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          {isSubmitting ? (
            <> <LoadingSpinner size="sm" /> Saving... </>
          ) : (
            submitLabel
          )}
        </Button>
      </div>
    </form>
  );
}
