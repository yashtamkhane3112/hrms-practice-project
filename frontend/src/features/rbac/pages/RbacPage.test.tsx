import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RbacPage } from './RbacPage';

vi.mock('../hooks/useRbac', () => {
  const emptyQuery = () => ({
    data: { data: [] },
    isLoading: false,
    isFetching: false,
    error: null,
    refetch: vi.fn(),
  });
  return {
    useRbacRoles: emptyQuery,
    useRbacPermissions: emptyQuery,
    useRbacUsers: emptyQuery,
    useRbacMutations: () => ({
      setPermissions: { mutateAsync: vi.fn() },
      setUserRoles: { mutateAsync: vi.fn() },
      createUser: { mutateAsync: vi.fn() },
      createRole: { mutateAsync: vi.fn() },
      deleteRole: { mutateAsync: vi.fn() },
      createPermission: { mutateAsync: vi.fn() },
    }),
  };
});

vi.mock('@features/employees/hooks/useEmployees', () => ({
  useEmployees: () => ({ data: { data: [] } }),
}));

vi.mock('../components/RolesPanel', () => ({
  RolesPanel: () => <div>Roles table</div>,
}));
vi.mock('../components/PermissionMatrix', () => ({
  PermissionMatrix: () => <div>Permission Matrix table</div>,
}));
vi.mock('../components/UsersPanel', () => ({
  UsersPanel: () => <div>Users and Roles table</div>,
}));

describe('RbacPage tabs', () => {
  it('shows only the Roles section by default', () => {
    render(<RbacPage />);

    expect(screen.getByText('Roles table')).toBeInTheDocument();
    expect(screen.queryByText('Permission Matrix table')).toBeNull();
    expect(screen.queryByText('Users and Roles table')).toBeNull();
    expect(screen.getByRole('tab', { name: 'Roles' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByLabelText('New role')).toBeInTheDocument();
    expect(screen.queryByLabelText('New permission key')).toBeNull();
  });

  it('switches sections on the same page when a tab button is clicked', () => {
    render(<RbacPage />);

    fireEvent.click(screen.getByRole('tab', { name: 'Users' }));
    expect(screen.getByText('Users and Roles table')).toBeInTheDocument();
    expect(screen.queryByText('Roles table')).toBeNull();
    expect(screen.queryByText('Permission Matrix table')).toBeNull();
    expect(screen.getByRole('tab', { name: 'Users' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('tab', { name: 'Permission Matrix' }));
    expect(screen.getByText('Permission Matrix table')).toBeInTheDocument();
    expect(screen.queryByText('Users and Roles table')).toBeNull();
    expect(screen.getByLabelText('New permission key')).toBeInTheDocument();
    expect(screen.queryByLabelText('New role')).toBeNull();

    fireEvent.click(screen.getByRole('tab', { name: 'Roles' }));
    expect(screen.getByText('Roles table')).toBeInTheDocument();
    expect(screen.queryByText('Permission Matrix table')).toBeNull();
  });
});
