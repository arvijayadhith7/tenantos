import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AuditPage } from '@/features/audit/AuditPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { BrandingPage } from '@/features/branding/BrandingPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { MembershipsPage } from '@/features/memberships/MembershipsPage';
import { PermissionsPage } from '@/features/permissions/PermissionsPage';
import { ProjectsPage } from '@/features/projects/ProjectsPage';
import { RolesPage } from '@/features/roles/RolesPage';
import { TenantsPage } from '@/features/tenants/TenantsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <AdminLayout />,
    children: [
      { path: '/', element: <Navigate to="/dashboard" replace /> },
      { path: '/dashboard', element: <DashboardPage /> },
      { path: '/projects', element: <ProjectsPage /> },
      { path: '/users', element: <UsersPage /> },
      { path: '/memberships', element: <MembershipsPage /> },
      { path: '/roles', element: <RolesPage /> },
      { path: '/permissions', element: <PermissionsPage /> },
      { path: '/branding', element: <BrandingPage /> },
      { path: '/audit', element: <AuditPage /> },
      { path: '/tenants', element: <TenantsPage /> },
    ],
  },
]);
