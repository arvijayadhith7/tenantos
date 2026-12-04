import { Outlet } from 'react-router-dom';
import styled from 'styled-components';
import { SidebarNav } from '@/components/navigation/SidebarNav';
import { useBranding } from '@/contexts/BrandingContext';

const Container = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 240px 1fr;
`;

const Sidebar = styled.aside`
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px 16px;
`;

const BrandTitle = styled.div`
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 20px;
  padding-left: 8px;
`;

const Main = styled.main`
  padding: 28px 32px;
`;

export function AdminLayout() {
  const { branding } = useBranding();

  return (
    <Container>
      <Sidebar>
        <BrandTitle>{branding.displayName}</BrandTitle>
        <SidebarNav />
      </Sidebar>
      <Main>
        <Outlet />
      </Main>
    </Container>
  );
}
