import { useState } from 'react';
import { Menu, LogOut, X } from 'lucide-react';
import { Outlet, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { SidebarNav } from '@/components/navigation/SidebarNav';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useBranding } from '@/contexts/BrandingContext';
import { useTenant } from '@/contexts/TenantContext';

const Container = styled.div`
  min-height: 100vh;
  display: grid;
  grid-template-columns: 250px 1fr;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const Sidebar = styled.aside<{ $open: boolean }>`
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;

  @media (max-width: 768px) {
    display: ${({ $open }) => ($open ? 'flex' : 'none')};
    position: fixed;
    inset: 0 auto 0 0;
    width: 260px;
    z-index: 40;
  }
`;

const TopBar = styled.header`
  display: none;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: ${({ theme }) => theme.colors.surface};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 768px) {
    display: flex;
  }
`;

const BrandTitle = styled.div`
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 4px;
`;

const TenantSub = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.mutedText};
  margin-bottom: 20px;
`;

const Main = styled.main`
  padding: 28px 32px;

  @media (max-width: 768px) {
    padding: 20px 16px;
  }
`;

export function AdminLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { branding } = useBranding();
  const { activeTenant } = useTenant();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <TopBar>
        <strong>{branding.displayName}</strong>
        <Button $variant="secondary" onClick={() => setMobileOpen((v) => !v)}>
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </Button>
      </TopBar>
      <Container>
        <Sidebar $open={mobileOpen}>
          <div>
            <BrandTitle>{branding.displayName}</BrandTitle>
            <TenantSub>{activeTenant ? activeTenant.name : 'No workspace selected'}</TenantSub>
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
          <Button $variant="secondary" onClick={() => void handleLogout()}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </Button>
        </Sidebar>
        <Main>
          <Outlet />
        </Main>
      </Container>
    </div>
  );
}
