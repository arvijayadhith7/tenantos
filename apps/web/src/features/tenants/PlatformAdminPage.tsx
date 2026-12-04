import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

export function PlatformAdminPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['platform-tenants'],
    queryFn: async () => (await tenantosApi.listTenants()).data.data ?? [],
    retry: false,
  });

  return (
    <div>
      <PageHeader
        title="Platform Super Admin Dashboard"
        subtitle="Monitor provisioned organizations and database-per-tenant lifecycle"
      />
      {isLoading ? <Card>Loading platform tenants...</Card> : null}
      {isError ? <Alert $tone="error">{extractApiErrorMessage(error)}</Alert> : null}
      {!isLoading && !isError && data && data.length === 0 ? (
        <EmptyState
          title="No tenants provisioned"
          description="Provisioned organizations will appear here once created."
        />
      ) : null}
      {data && data.length > 0 ? (
        <Card>
          {data.map((tenant) => (
            <div
              key={tenant.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px 0',
                borderBottom: '1px solid #e2e8f0',
              }}
            >
              <div>
                <strong>{tenant.name}</strong>
                <div style={{ fontSize: '13px', color: '#64748b' }}>
                  {tenant.slug} · {tenant.plan}
                </div>
              </div>
              <Badge $tone={tenant.status === 'active' ? 'success' : 'warning'}>
                {tenant.status}
              </Badge>
            </div>
          ))}
        </Card>
      ) : null}
    </div>
  );
}
