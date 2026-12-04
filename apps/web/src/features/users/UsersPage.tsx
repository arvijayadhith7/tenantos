import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

export function UsersPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['tenant-users'],
    queryFn: async () => (await tenantosApi.listTenantUsers()).data.data ?? [],
    retry: false,
  });

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Manage members inside the active tenant workspace"
      />
      {isLoading ? <Card>Loading users...</Card> : null}
      {isError ? <Alert $tone="error">{extractApiErrorMessage(error)}</Alert> : null}
      {!isLoading && !isError && data && data.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Users invited to this workspace will appear here."
        />
      ) : null}
      {data && data.length > 0 ? (
        <Card>
          {data.map((u) => (
            <div
              key={u.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div>
                <strong>{u.fullName}</strong>
                <div style={{ fontSize: '13px', color: '#64748b' }}>{u.email}</div>
              </div>
              <Badge $tone={u.isActive ? 'success' : 'warning'}>
                {u.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          ))}
        </Card>
      ) : null}
    </div>
  );
}
