import { useQuery } from '@tanstack/react-query';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Card, CardGrid } from '@/components/ui/Card';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

export function RolesPermissionsPage() {
  const rolesQuery = useQuery({
    queryKey: ['rbac-roles'],
    queryFn: async () => (await tenantosApi.listRoles()).data.data ?? [],
    retry: false,
  });

  const permissionsQuery = useQuery({
    queryKey: ['rbac-permissions'],
    queryFn: async () => (await tenantosApi.listPermissions()).data.data ?? [],
    retry: false,
  });

  return (
    <div>
      <PageHeader
        title="Roles & Permissions"
        subtitle="Dynamic tenant-scoped RBAC roles and permission catalog (Member 3 RBAC API)"
      />
      <CardGrid>
        <Card>
          <h3 style={{ marginTop: 0 }}>Tenant Roles</h3>
          {rolesQuery.isLoading ? <p>Loading roles...</p> : null}
          {rolesQuery.isError ? (
            <Alert $tone="error">{extractApiErrorMessage(rolesQuery.error)}</Alert>
          ) : null}
          {!rolesQuery.isLoading && !rolesQuery.isError && rolesQuery.data?.length === 0 ? (
            <EmptyState title="No roles" description="No roles configured for this tenant yet." />
          ) : null}
          {rolesQuery.data?.map((role) => (
            <div key={role.id} style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
              <strong>{role.name}</strong> {role.isSystem ? <Badge>System</Badge> : null}
            </div>
          ))}
        </Card>

        <Card>
          <h3 style={{ marginTop: 0 }}>Permission Catalog</h3>
          {permissionsQuery.isLoading ? <p>Loading permissions...</p> : null}
          {permissionsQuery.isError ? (
            <Alert $tone="error">{extractApiErrorMessage(permissionsQuery.error)}</Alert>
          ) : null}
          {!permissionsQuery.isLoading &&
          !permissionsQuery.isError &&
          permissionsQuery.data?.length === 0 ? (
            <EmptyState title="No permissions" description="Permission catalog is empty." />
          ) : null}
          {permissionsQuery.data?.map((perm) => (
            <div key={perm.id} style={{ padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
              <code>{perm.key}</code>
            </div>
          ))}
        </Card>
      </CardGrid>
    </div>
  );
}
