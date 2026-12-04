import { NavLink } from 'react-router-dom';
import {
  Building2,
  FolderKanban,
  Layers,
  LayoutDashboard,
  Palette,
  ShieldCheck,
  UserCog,
  Users,
} from 'lucide-react';
import styled from 'styled-components';
import { useAuth } from '@/contexts/AuthContext';

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const StyledLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 14px;
  color: ${({ theme }) => theme.colors.mutedText};

  &.active {
    background-color: #eff6ff;
    color: ${({ theme }) => theme.colors.accent};
    font-weight: 600;
  }
`;

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useAuth();

  const items = [
    { to: '/dashboard', label: 'Tenant Dashboard', icon: LayoutDashboard },
    { to: '/workspaces', label: 'Workspaces', icon: Layers },
    { to: '/users', label: 'User Management', icon: Users },
    { to: '/roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { to: '/branding', label: 'Branding Settings', icon: Palette },
    { to: '/profile', label: 'Profile & Account', icon: UserCog },
    ...(user?.isPlatformAdmin
      ? [{ to: '/platform-admin', label: 'Platform Admin', icon: Building2 }]
      : []),
    { to: '/projects', label: 'Projects', icon: FolderKanban },
  ];

  return (
    <NavList>
      {items.map(({ to, label, icon: Icon }) => (
        <StyledLink key={to} to={to} onClick={onNavigate}>
          <Icon size={16} />
          <span>{label}</span>
        </StyledLink>
      ))}
    </NavList>
  );
}
