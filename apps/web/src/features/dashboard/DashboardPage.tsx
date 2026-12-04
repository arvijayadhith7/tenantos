import styled from 'styled-components';
import { PageHeader } from '@/components/common/PageHeader';
import { useHealthCheck } from '@/hooks/useHealthCheck';

const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 20px;
`;

export function DashboardPage() {
  const { data, isLoading, isError } = useHealthCheck();

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="TenantOS workspace overview and API connectivity" />
      <Card>
        <strong>API Status: </strong>
        {isLoading ? 'Checking...' : isError ? 'Offline' : (data?.status ?? 'Unknown')}
      </Card>
    </div>
  );
}
