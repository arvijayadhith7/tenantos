import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { BrandingPage } from '@/features/branding/BrandingPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { WorkspaceSelectionPage } from '@/features/memberships/WorkspaceSelectionPage';
import { ProjectsPage } from '@/features/projects/ProjectsPage';
import { RolesPermissionsPage } from '@/features/roles/RolesPermissionsPage';
import { PlatformAdminPage } from '@/features/tenants/PlatformAdminPage';
import { ProfileSettingsPage } from '@/features/users/ProfileSettingsPage';
import { UsersPage } from '@/features/users/UsersPage';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { PlatformLayout } from '@/layouts/PlatformLayout';

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/workspaces', element: <WorkspaceSelectionPage /> },
          { path: '/users', element: <UsersPage /> },
          { path: '/roles', element: <RolesPermissionsPage /> },
          { path: '/branding', element: <BrandingPage /> },
          { path: '/profile', element: <ProfileSettingsPage /> },
          { path: '/projects', element: <ProjectsPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute requirePlatformAdmin />,
    children: [
      {
        element: <PlatformLayout />,
        children: [{ path: '/platform-admin', element: <PlatformAdminPage /> }],
      },
    ],
  },
]);
