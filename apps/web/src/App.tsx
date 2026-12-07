import { useEffect, useMemo, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { ToastContainer } from "./components/ui/ToastContainer";
import { ActivityPage } from "./features/activity/ActivityPage";
import { AuthPages } from "./features/auth/AuthPages";
import { OverviewDashboard } from "./features/dashboard/OverviewDashboard";
import { OnboardingPage } from "./features/onboarding/OnboardingPage";
import { ProjectsPage } from "./features/projects/ProjectsPage";
import { RolesPage } from "./features/roles/RolesPage";
import { SettingsPage } from "./features/settings/SettingsPage";
import { TeamPage } from "./features/team/TeamPage";
import { WorkspacesPage } from "./features/workspaces/WorkspacesPage";
import { useToast } from "./hooks/useToast";
import {
  INITIAL_ACTIVITIES,
  INITIAL_INVITATIONS,
  INITIAL_MEMBERS,
  INITIAL_PROJECTS,
  INITIAL_WORKSPACES,
} from "./services/mockData";
import { tenantosService } from "./services/tenantosService";
import type {
  ActivityLog,
  AppRoute,
  PendingInvitation,
  ProjectItem,
  RoleName,
  TeamMember,
  UserProfile,
  Workspace,
} from "./types";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [route, setRoute] = useState<AppRoute>("overview");
  const [darkMode, setDarkMode] = useState(false);

  const [workspaces, setWorkspaces] = useState<Workspace[]>(INITIAL_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(INITIAL_WORKSPACES[0].id);
  const [projects, setProjects] = useState<ProjectItem[]>(INITIAL_PROJECTS);
  const [members, setMembers] = useState<TeamMember[]>(INITIAL_MEMBERS);
  const [invitations, setInvitations] = useState<PendingInvitation[]>(INITIAL_INVITATIONS);
  const [activities, setActivities] = useState<ActivityLog[]>(INITIAL_ACTIVITIES);

  const { toasts, pushToast, dismissToast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;
    tenantosService
      .getCurrentUser()
      .then((profile) => {
        setUser(profile);
        setIsDemoMode(false);
      })
      .catch(() => {
        localStorage.removeItem("accessToken");
      });
  }, []);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0],
    [workspaces, activeWorkspaceId]
  );

  function recordActivity(
    category: ActivityLog["category"],
    action: string,
    description: string
  ) {
    if (!user) return;
    const item: ActivityLog = {
      id: `EVT_${Math.floor(100000 + Math.random() * 899999)}`,
      workspaceId: activeWorkspace.id,
      actorName: user.displayName,
      actorEmail: user.email,
      category,
      action,
      description,
      status: "Completed",
      date: new Date().toISOString().slice(0, 10),
    };
    setActivities((prev) => [item, ...prev]);
  }

  function handleSwitchWorkspace(workspaceId: string) {
    const target = workspaces.find((w) => w.id === workspaceId);
    if (!target || target.status !== "Active") {
      pushToast("error", "Workspace unavailable", "Suspended or inactive workspaces cannot be opened.");
      return;
    }
    setActiveWorkspaceId(workspaceId);
    pushToast("info", "Workspace switched", `Active context: ${target.name}`);
  }

  async function handleLogout() {
    await tenantosService.logout(localStorage.getItem("refreshToken")).catch(() => {});
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setIsDemoMode(false);
    setRoute("overview");
  }

  if (!user) {
    return (
      <>
        <AuthPages
          onAuthenticated={(u, demo) => {
            setUser(u);
            setIsDemoMode(demo);
            setRoute("overview");
          }}
          onNotify={pushToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <AppShell
        route={route}
        onNavigate={setRoute}
        user={user}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSwitchWorkspace={handleSwitchWorkspace}
        darkMode={darkMode}
        onToggleDarkMode={setDarkMode}
        onLogout={() => void handleLogout()}
        isDemoMode={isDemoMode}
      >
        {route === "overview" ? (
          <OverviewDashboard
            user={user}
            workspaces={workspaces}
            activeWorkspace={activeWorkspace}
            projects={projects}
            activities={activities}
            onSwitchWorkspace={handleSwitchWorkspace}
            onNavigate={setRoute}
          />
        ) : null}

        {route === "onboarding" ? (
          <OnboardingPage
            workspaces={workspaces}
            onCreateWorkspace={(ws) => {
              setWorkspaces((prev) => [ws, ...prev]);
              recordActivity("Workspace", "Organization Provisioned", `Created ${ws.name}.`);
            }}
            onSelectWorkspace={(id) => {
              handleSwitchWorkspace(id);
              setRoute("overview");
            }}
            onNotify={pushToast}
          />
        ) : null}

        {route === "workspaces" ? (
          <WorkspacesPage
            workspaces={workspaces}
            activeWorkspace={activeWorkspace}
            currentUserRole={user.platformRole}
            onSwitchWorkspace={handleSwitchWorkspace}
            onCreateWorkspace={(ws) => {
              setWorkspaces((prev) => [ws, ...prev]);
              recordActivity("Workspace", "Workspace Created", `Created ${ws.name}.`);
            }}
            onUpdateWorkspace={(updated) => {
              setWorkspaces((prev) => prev.map((w) => (w.id === updated.id ? updated : w)));
              recordActivity("Workspace", "Workspace Updated", `Updated ${updated.name}.`);
            }}
            onNotify={pushToast}
          />
        ) : null}

        {route === "projects" ? (
          <ProjectsPage
            activeWorkspace={activeWorkspace}
            projects={projects}
            currentUserRole={user.platformRole}
            ownerName={user.displayName}
            onCreateProject={(prj) => {
              setProjects((prev) => [prj, ...prev]);
              recordActivity("Project", "Project Created", `Created ${prj.name} (${prj.key}).`);
            }}
            onUpdateProject={(prj) => {
              setProjects((prev) => prev.map((p) => (p.id === prj.id ? prj : p)));
              recordActivity("Project", "Project Updated", `Updated ${prj.name}.`);
            }}
            onDeleteProject={(id) => {
              const target = projects.find((p) => p.id === id);
              setProjects((prev) => prev.filter((p) => p.id !== id));
              if (target) {
                recordActivity("Project", "Project Deleted", `Deleted ${target.name}.`);
              }
            }}
            onNotify={pushToast}
          />
        ) : null}

        {route === "team" ? (
          <TeamPage
            activeWorkspace={activeWorkspace}
            members={members}
            invitations={invitations}
            currentUserRole={user.platformRole}
            invitedBy={user.displayName}
            onInviteMember={(inv) => {
              setInvitations((prev) => [inv, ...prev]);
              recordActivity("User", "Member Invited", `Invited ${inv.email} as ${inv.role}.`);
            }}
            onRevokeInvite={(id) => setInvitations((prev) => prev.filter((i) => i.id !== id))}
            onUpdateMember={(updated) => {
              setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
              recordActivity("Security", "Member Updated", `Updated ${updated.name} (${updated.role}).`);
            }}
            onRemoveMember={(id) => {
              const target = members.find((m) => m.id === id);
              setMembers((prev) => prev.filter((m) => m.id !== id));
              if (target) {
                recordActivity("User", "Member Removed", `Removed ${target.name}.`);
              }
            }}
            onNotify={pushToast}
          />
        ) : null}

        {route === "roles" ? (
          <RolesPage
            currentUserRole={user.platformRole}
            onChangeSimulatedRole={(role: RoleName) => {
              setUser((prev) => (prev ? { ...prev, platformRole: role } : prev));
              pushToast("info", "Role preview updated", `UI now reflects ${role} permissions.`);
            }}
          />
        ) : null}

        {route === "activity" ? (
          <ActivityPage activeWorkspace={activeWorkspace} activities={activities} />
        ) : null}

        {route === "settings" ? (
          <SettingsPage
            user={user}
            activeWorkspace={activeWorkspace}
            darkMode={darkMode}
            onToggleDarkMode={setDarkMode}
            onUpdateUser={setUser}
            onUpdateWorkspace={(updated) =>
              setWorkspaces((prev) => prev.map((w) => (w.id === updated.id ? updated : w)))
            }
            onNotify={pushToast}
          />
        ) : null}
      </AppShell>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
