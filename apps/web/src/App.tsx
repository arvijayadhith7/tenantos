import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { AppShell } from "./components/layout/AppShell";
import { DashboardSkeleton } from "./components/ui/Skeleton";
import { ToastContainer } from "./components/ui/ToastContainer";
import { AuthPages } from "./features/auth/AuthPages";
import { WorkspaceGatePage } from "./features/auth/WorkspaceGatePage";
import { OverviewDashboard } from "./features/dashboard/OverviewDashboard";
import { SystemStateScreen, type SystemStateKind } from "./features/system/SystemStateScreen";
import { useToast } from "./hooks/useToast";
import {
  INITIAL_ACTIVITIES,
  INITIAL_CATEGORIES,
  INITIAL_INVITATIONS,
  INITIAL_MEMBERS,
  INITIAL_MENU_ITEMS,
  INITIAL_ORDERS,
  INITIAL_RESTAURANTS,
  INITIAL_TRANSACTIONS,
  ROLE_PERMISSION_MATRIX,
} from "./services/mockData";
import { tenantosService } from "./services/tenantosService";
import { resolveTenantFromEmail } from "./utils/tenantResolution";
import type {
  ActivityLog,
  AppRoute,
  BillingTransaction,
  MenuCategory,
  MenuItem,
  OrderStatus,
  PendingInvitation,
  PermissionKey,
  RestaurantOrder,
  RestaurantTenant,
  RoleName,
  TeamMember,
  UserProfile,
} from "./types";

const ActivityPage = lazy(() =>
  import("./features/activity/ActivityPage").then((m) => ({ default: m.ActivityPage }))
);
const BillingPage = lazy(() =>
  import("./features/billing/BillingPage").then((m) => ({ default: m.BillingPage }))
);
const MenuPage = lazy(() =>
  import("./features/menu/MenuPage").then((m) => ({ default: m.MenuPage }))
);
const OnboardingPage = lazy(() =>
  import("./features/onboarding/OnboardingPage").then((m) => ({ default: m.OnboardingPage }))
);
const OrdersPage = lazy(() =>
  import("./features/orders/OrdersPage").then((m) => ({ default: m.OrdersPage }))
);
const PosPage = lazy(() =>
  import("./features/pos/PosPage").then((m) => ({ default: m.PosPage }))
);
const ReportsPage = lazy(() =>
  import("./features/reports/ReportsPage").then((m) => ({ default: m.ReportsPage }))
);
const RolesPage = lazy(() =>
  import("./features/roles/RolesPage").then((m) => ({ default: m.RolesPage }))
);
const SettingsPage = lazy(() =>
  import("./features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage }))
);
const TeamPage = lazy(() =>
  import("./features/team/TeamPage").then((m) => ({ default: m.TeamPage }))
);

const ROUTE_PERMISSIONS: Partial<Record<AppRoute, PermissionKey>> = {
  pos: "billing:create",
  billing: "billing:view",
  reports: "reports:view",
  team: "users:manage",
  activity: "reports:view",
};

const STORAGE_KEY = "tenantos_demo_v1";

function loadSaved<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, T>;
    return parsed[key] ?? fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [tenantVerified, setTenantVerified] = useState(false);
  const [route, setRoute] = useState<AppRoute>("overview");
  const [darkMode, setDarkMode] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [previewState, setPreviewState] = useState<SystemStateKind | "skeleton" | null>(null);

  const [restaurants, setRestaurants] = useState<RestaurantTenant[]>(() => {
    const saved = loadSaved("restaurants", INITIAL_RESTAURANTS);
    const savedIds = new Set(saved.map((r) => r.id));
    const missing = INITIAL_RESTAURANTS.filter((r) => !savedIds.has(r.id));
    return missing.length > 0 ? [...saved, ...missing] : saved;
  });
  const [activeTenantId, setActiveTenantId] = useState<string>(INITIAL_RESTAURANTS[0].id);
  const [categories, setCategories] = useState<MenuCategory[]>(() =>
    loadSaved("categories", INITIAL_CATEGORIES)
  );
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() =>
    loadSaved("menuItems", INITIAL_MENU_ITEMS)
  );
  const [orders, setOrders] = useState<RestaurantOrder[]>(() =>
    loadSaved("orders", INITIAL_ORDERS)
  );
  const [transactions, setTransactions] = useState<BillingTransaction[]>(() =>
    loadSaved("transactions", INITIAL_TRANSACTIONS)
  );
  const [members, setMembers] = useState<TeamMember[]>(() =>
    loadSaved("members", INITIAL_MEMBERS)
  );
  const [invitations, setInvitations] = useState<PendingInvitation[]>(() =>
    loadSaved("invitations", INITIAL_INVITATIONS)
  );
  const [activities, setActivities] = useState<ActivityLog[]>(() =>
    loadSaved("activities", INITIAL_ACTIVITIES)
  );

  const { toasts, pushToast, dismissToast } = useToast();

  const activeRestaurant = useMemo(
    () => restaurants.find((r) => r.id === activeTenantId) ?? restaurants[0],
    [restaurants, activeTenantId]
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Dynamic White-Labeling: apply active restaurant accent color
  useEffect(() => {
    document.documentElement.style.setProperty("--accent-coral", activeRestaurant.accentColor);
  }, [activeRestaurant.accentColor]);

  // Persist demo workspace state across reloads
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          restaurants,
          categories,
          menuItems,
          orders,
          transactions,
          members,
          invitations,
          activities,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [restaurants, categories, menuItems, orders, transactions, members, invitations, activities]);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    const onExpired = () => setPreviewState("session-expired");
    window.addEventListener("tenantos:session-expired", onExpired);
    return () => window.removeEventListener("tenantos:session-expired", onExpired);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;
    tenantosService
      .getCurrentUser()
      .then((profile) => {
        setUser(profile);
        setIsDemoMode(false);
        const matched = resolveTenantFromEmail(profile.email, restaurants);
        if (matched && matched.status === "Active") {
          setActiveTenantId(matched.id);
          setTenantVerified(true);
        }
      })
      .catch(() => {
        localStorage.removeItem("accessToken");
      });
  }, []);

  function recordActivity(
    category: ActivityLog["category"],
    action: string,
    description: string
  ) {
    if (!user) return;
    const item: ActivityLog = {
      id: `EVT_${Math.floor(10000 + Math.random() * 89999)}`,
      tenantId: activeRestaurant.id,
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

  async function handleSwitchRestaurant(tenantId: string) {
    const target = restaurants.find((r) => r.id === tenantId);
    if (!target || target.status !== "Active") {
      setPreviewState("tenant-suspended");
      pushToast("error", "Restaurant suspended", "Selected restaurant is currently inactive.");
      return;
    }

    if (!isDemoMode) {
      try {
        const res = await tenantosService.verifyTenantMembership(target.id);
        if (!res.active) {
          setPreviewState("unauthorized");
          return;
        }
      } catch (err: unknown) {
        const status = (err as { status?: number })?.status;
        if (status !== 404) {
          setPreviewState("unauthorized");
          return;
        }
      }
    }

    setPreviewState(null);
    setActiveTenantId(tenantId);
    setTenantVerified(true);
    pushToast("info", "Restaurant switched", `Active tenant: ${target.name}`);
  }

  async function handleLogout() {
    await tenantosService.logout(localStorage.getItem("refreshToken")).catch(() => {});
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setUser(null);
    setIsDemoMode(false);
    setTenantVerified(false);
    setRoute("overview");
  }

  if (!isOnline) {
    return (
      <SystemStateScreen
        kind="offline"
        onPrimaryAction={() => setIsOnline(navigator.onLine)}
      />
    );
  }

  if (!user) {
    return (
      <>
        <AuthPages
          onAuthenticated={(u, demo) => {
            setUser(u);
            setIsDemoMode(demo);
            setRoute("overview");
            const matched = resolveTenantFromEmail(u.email, restaurants);
            if (matched && matched.status === "Active") {
              setActiveTenantId(matched.id);
              setTenantVerified(true);
              pushToast(
                "success",
                `Welcome to ${matched.name}`,
                `Resolved workspace from @${u.email.split("@")[1] ?? matched.subdomain}`
              );
            } else {
              setTenantVerified(false);
            }
          }}
          onNotify={pushToast}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (!tenantVerified) {
    if (previewState === "unauthorized") {
      return (
        <SystemStateScreen
          kind="unauthorized"
          onPrimaryAction={() => setPreviewState(null)}
        />
      );
    }
    return (
      <>
        <WorkspaceGatePage
          user={user}
          restaurants={restaurants}
          isDemoMode={isDemoMode}
          onVerifiedSelect={(tenant) => {
            setActiveTenantId(tenant.id);
            setTenantVerified(true);
            setRoute("overview");
            pushToast("success", "Membership verified", `Entered ${tenant.name}`);
          }}
          onUnauthorized={() => setPreviewState("unauthorized")}
          onCreateNew={() => {
            setTenantVerified(true);
            setRoute("onboarding");
          }}
          onLogout={() => void handleLogout()}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const requiredPerm = ROUTE_PERMISSIONS[route];
  const hasRouteAccess =
    !requiredPerm || ROLE_PERMISSION_MATRIX[user.platformRole].includes(requiredPerm);

  return (
    <>
      <AppShell
        route={route}
        onNavigate={(next) => {
          setPreviewState(null);
          setRoute(next);
        }}
        user={user}
        restaurants={restaurants}
        activeRestaurant={activeRestaurant}
        onSwitchRestaurant={handleSwitchRestaurant}
        darkMode={darkMode}
        onToggleDarkMode={setDarkMode}
        onLogout={() => void handleLogout()}
        isDemoMode={isDemoMode}
      >
        {previewState === "skeleton" ? (
          <div>
            <div style={{ marginBottom: "12px", display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn-dark-pill" onClick={() => setPreviewState(null)}>
                Exit Skeleton Preview
              </button>
            </div>
            <DashboardSkeleton />
          </div>
        ) : previewState ? (
          <SystemStateScreen
            kind={previewState}
            onPrimaryAction={() => {
              if (previewState === "session-expired") {
                setPreviewState(null);
                void handleLogout();
                return;
              }
              setPreviewState(null);
              setRoute("overview");
            }}
            secondaryLabel="Exit Preview"
            onSecondaryAction={() => setPreviewState(null)}
          />
        ) : !hasRouteAccess ? (
          <SystemStateScreen
            kind="unauthorized"
            onPrimaryAction={() => setRoute("overview")}
          />
        ) : route === "overview" ? (
          <OverviewDashboard
            user={user}
            restaurants={restaurants}
            activeRestaurant={activeRestaurant}
            orders={orders}
            transactions={transactions}
            menuItems={menuItems}
            onSwitchRestaurant={handleSwitchRestaurant}
            onNavigate={setRoute}
          />
        ) : (
          <Suspense fallback={<DashboardSkeleton />}>
            {route === "pos" ? (
              <PosPage
                activeRestaurant={activeRestaurant}
                categories={categories}
                menuItems={menuItems}
                cashierName={user.displayName}
                onCompleteOrder={(newOrder) => {
                  setOrders((prev) => [newOrder, ...prev]);
                  const txn: BillingTransaction = {
                    id: `TXN_${Math.floor(10000 + Math.random() * 89999)}`,
                    tenantId: activeRestaurant.id,
                    orderId: newOrder.id,
                    orderNumber: newOrder.orderNumber,
                    amount: newOrder.total,
                    paymentMethod: newOrder.paymentMethod,
                    status: "Paid",
                    cashierName: user.displayName,
                    createdAt: newOrder.createdAt,
                  };
                  setTransactions((prev) => [txn, ...prev]);
                  setMenuItems((prev) =>
                    prev.map((m) => {
                      const ordered = newOrder.items.find((i) => i.menuItemId === m.id);
                      return ordered ? { ...m, soldCount: m.soldCount + ordered.quantity } : m;
                    })
                  );
                  recordActivity(
                    "Billing",
                    `Bill Generated (${newOrder.orderNumber})`,
                    `Created ${newOrder.orderType} bill via ${newOrder.paymentMethod} (${activeRestaurant.currencySymbol}${newOrder.total.toFixed(2)}).`
                  );
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "menu" ? (
              <MenuPage
                activeRestaurant={activeRestaurant}
                categories={categories}
                menuItems={menuItems}
                currentUserRole={user.platformRole}
                onAddCategory={(cat) => {
                  setCategories((prev) => [...prev, cat]);
                  recordActivity("Menu", "Category Added", `Added category ${cat.name}.`);
                }}
                onCreateItem={(item) => {
                  setMenuItems((prev) => [item, ...prev]);
                  recordActivity("Menu", "Menu Item Added", `Added ${item.name}.`);
                }}
                onUpdateItem={(item) => {
                  setMenuItems((prev) => prev.map((m) => (m.id === item.id ? item : m)));
                  recordActivity("Menu", "Menu Item Updated", `Updated ${item.name}.`);
                }}
                onDeleteItem={(id) => {
                  const target = menuItems.find((m) => m.id === id);
                  setMenuItems((prev) => prev.filter((m) => m.id !== id));
                  if (target) recordActivity("Menu", "Menu Item Deleted", `Deleted ${target.name}.`);
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "orders" ? (
              <OrdersPage
                activeRestaurant={activeRestaurant}
                orders={orders}
                onUpdateOrderStatus={(orderId, nextStatus: OrderStatus) => {
                  setOrders((prev) =>
                    prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o))
                  );
                  recordActivity("Order", `Order ${nextStatus}`, `Updated order ${orderId} to ${nextStatus}.`);
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "billing" ? (
              <BillingPage
                activeRestaurant={activeRestaurant}
                transactions={transactions}
                currentUserRole={user.platformRole}
                onRefundTransaction={(txnId) => {
                  setTransactions((prev) =>
                    prev.map((t) => (t.id === txnId ? { ...t, status: "Refunded" } : t))
                  );
                  recordActivity("Billing", "Transaction Refunded", `Refunded transaction ${txnId}.`);
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "reports" ? (
              <ReportsPage
                activeRestaurant={activeRestaurant}
                orders={orders}
                transactions={transactions}
                menuItems={menuItems}
              />
            ) : null}

            {route === "team" ? (
              <TeamPage
                activeRestaurant={activeRestaurant}
                members={members}
                invitations={invitations}
                currentUserRole={user.platformRole}
                invitedBy={user.displayName}
                onInviteMember={(inv) => {
                  setInvitations((prev) => [inv, ...prev]);
                  recordActivity("Permission", "Employee Invited", `Invited ${inv.email} as ${inv.role}.`);
                }}
                onRevokeInvite={(id) => setInvitations((prev) => prev.filter((i) => i.id !== id))}
                onUpdateMember={(updated) => {
                  setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
                  recordActivity("Permission", "Employee Updated", `Updated ${updated.name} (${updated.role}).`);
                }}
                onRemoveMember={(id) => {
                  const target = members.find((m) => m.id === id);
                  setMembers((prev) => prev.filter((m) => m.id !== id));
                  if (target) recordActivity("Permission", "Employee Removed", `Removed ${target.name}.`);
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "roles" ? (
              <RolesPage
                currentUserRole={user.platformRole}
                onChangeSimulatedRole={(role: RoleName) => {
                  setUser((prev) => (prev ? { ...prev, platformRole: role } : prev));
                  pushToast("info", "Role updated", `UI now reflects ${role} permissions.`);
                }}
              />
            ) : null}

            {route === "activity" ? (
              <ActivityPage activeRestaurant={activeRestaurant} activities={activities} />
            ) : null}

            {route === "onboarding" ? (
              <OnboardingPage
                restaurants={restaurants}
                onCreateRestaurant={(tenant) => {
                  setRestaurants((prev) => [tenant, ...prev]);
                  recordActivity("Settings", "Restaurant Provisioned", `Created ${tenant.name}.`);
                }}
                onSelectRestaurant={(id) => {
                  handleSwitchRestaurant(id);
                  setRoute("overview");
                }}
                onNotify={pushToast}
              />
            ) : null}

            {route === "settings" ? (
              <SettingsPage
                user={user}
                activeRestaurant={activeRestaurant}
                darkMode={darkMode}
                onToggleDarkMode={setDarkMode}
                onUpdateUser={setUser}
                onUpdateRestaurant={(updated) => {
                  setRestaurants((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
                  recordActivity("Settings", "Restaurant Updated", `Updated ${updated.name} branding/tax.`);
                }}
                onResetDemoData={() => {
                  localStorage.removeItem(STORAGE_KEY);
                  setRestaurants(INITIAL_RESTAURANTS);
                  setActiveTenantId(INITIAL_RESTAURANTS[0].id);
                  setCategories(INITIAL_CATEGORIES);
                  setMenuItems(INITIAL_MENU_ITEMS);
                  setOrders(INITIAL_ORDERS);
                  setTransactions(INITIAL_TRANSACTIONS);
                  setMembers(INITIAL_MEMBERS);
                  setInvitations(INITIAL_INVITATIONS);
                  setActivities(INITIAL_ACTIVITIES);
                  pushToast("info", "Demo data reset", "Restored default Hotel Sai & Cafe Pune data.");
                }}
                onPreviewState={(kind) => setPreviewState(kind)}
                onNotify={pushToast}
              />
            ) : null}
          </Suspense>
        )}
      </AppShell>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
