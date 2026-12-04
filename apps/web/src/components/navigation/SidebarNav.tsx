import { NavLink } from 'react-router-dom';
import {
  Building2,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  Palette,
  ScrollText,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import styled from 'styled-components';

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

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/users', label: 'Users', icon: Users },
  { to: '/memberships', label: 'Memberships', icon: UserCheck },
  { to: '/roles', label: 'Roles', icon: ShieldCheck },
  { to: '/permissions', label: 'Permissions', icon: KeyRound },
  { to: '/branding', label: 'Branding', icon: Palette },
  { to: '/audit', label: 'Audit Logs', icon: ScrollText },
  { to: '/tenants', label: 'Tenants', icon: Building2 },
];

export function SidebarNav() {
  return (
    <NavList>
      {navItems.map(({ to, label, icon: Icon }) => (
        <StyledLink key={to} to={to}>
          <Icon size={16} />
          <span>{label}</span>
        </StyledLink>
      ))}
    </NavList>
  );
}
