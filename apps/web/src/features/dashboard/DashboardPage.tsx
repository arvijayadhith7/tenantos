import { PageHeader } from '@/components/common/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Card, CardGrid } from '@/components/ui/Card';
import { useAuth } from '@/contexts/AuthContext';
import { useTenant } from '@/contexts/TenantContext';
import { useHealthCheck } from '@/hooks/useHealthCheck';

export function DashboardPage() {
  const { user } = useAuth();
  const { activeTenant } = useTenant();
  const health = useHealthCheck();

  return (
    <div>
      <PageHeader
        title="Tenant Dashboard"
        subtitle="Active workspace overview and platform connectivity"
      />
      <CardGrid>
        <Card>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
            Active Workspace
          </div>
          <strong>{activeTenant ? activeTenant.name : 'Not selected'}</strong>
        </Card>
        <Card>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
            Signed-in User
          </div>
          <strong>{user?.fullName ?? user?.email ?? 'Unknown'}</strong>
        </Card>
        <Card>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '6px' }}>
            Backend Health
          </div>
          <Badge $tone={health.data?.status === 'ok' ? 'success' : 'warning'}>
            {health.isLoading ? 'Checking...' : health.isError ? 'Offline' : (health.data?.status ?? 'Unknown')}
          </Badge>
        </Card>
      </CardGrid>
    </div>
  );
}
