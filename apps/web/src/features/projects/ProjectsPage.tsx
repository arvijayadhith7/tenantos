import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';

export function ProjectsPage() {
  return (
    <div>
      <PageHeader title="Projects" subtitle="Tenant-isolated projects workspace" />
      <EmptyState
        title="Projects module ready for backend integration"
        description="Projects fetched from the tenant database will be displayed here."
      />
    </div>
  );
}
