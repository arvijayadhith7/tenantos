import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { EmptyState } from '@/components/common/EmptyState';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardGrid } from '@/components/ui/Card';
import { useTenant } from '@/contexts/TenantContext';
import { extractApiErrorMessage } from '@/services/apiClient';
import { tenantosApi } from '@/services/tenantosApi';

const WorkspaceCard = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export function WorkspaceSelectionPage() {
  const { setActiveTenant } = useTenant();
  const [switchError, setSwitchError] = useState<string | null>(null);
  const [switchingSlug, setSwitchingSlug] = useState<string | null>(null);
  const navigate = useNavigate();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['workspaces'],
    queryFn: async () => (await tenantosApi.listMyWorkspaces()).data.data ?? [],
    retry: false,
  });

  const handleSelect = async (tenantSlug: string) => {
    setSwitchError(null);
    setSwitchingSlug(tenantSlug);
    try {
      const { data: res } = await tenantosApi.switchWorkspace({ tenantSlug });
      if (res.data) {
        localStorage.setItem('tenantos_access_token', res.data.accessToken);
        setActiveTenant(res.data.tenant);
        navigate('/dashboard');
      }
    } catch (err) {
      setSwitchError(extractApiErrorMessage(err));
    } finally {
      setSwitchingSlug(null);
    }
  };

  return (
    <div>
      <PageHeader
        title="Select Workspace"
        subtitle="Choose an organization workspace to enter its isolated tenant context"
      />
      {switchError ? <Alert $tone="error">{switchError}</Alert> : null}
      {isLoading ? <Card>Loading your workspaces...</Card> : null}
      {isError ? <Alert $tone="error">{extractApiErrorMessage(error)}</Alert> : null}
      {!isLoading && !isError && data && data.length === 0 ? (
        <EmptyState
          title="No workspaces found"
          description="Ask an organization admin to invite you or create a new tenant."
        />
      ) : null}
      {data && data.length > 0 ? (
        <CardGrid>
          {data.map((ws) => (
            <WorkspaceCard key={ws.membershipId}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>{ws.tenantName}</strong>
                <Badge $tone={ws.tenantStatus === 'active' ? 'success' : 'warning'}>
                  {ws.tenantStatus}
                </Badge>
              </div>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Slug: {ws.tenantSlug}</span>
              <Button
                disabled={ws.tenantStatus !== 'active' || switchingSlug === ws.tenantSlug}
                onClick={() => void handleSelect(ws.tenantSlug)}
              >
                {switchingSlug === ws.tenantSlug ? 'Switching...' : 'Enter Workspace'}
              </Button>
            </WorkspaceCard>
          ))}
        </CardGrid>
      ) : null}
    </div>
  );
}
