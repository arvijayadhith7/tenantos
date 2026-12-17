export type AppRoute =
  | "overview"
  | "pos"
  | "menu"
  | "orders"
  | "billing"
  | "reports"
  | "team"
  | "roles"
  | "activity"
  | "settings"
  | "onboarding";

export type AuthScreen =
  | "login"
  | "signup"
  | "forgot-password"
  | "reset-password"
  | "verify-email";

export type RoleName = "Owner" | "Manager" | "Waiter";

export type PermissionKey =
  | "menu:create"
  | "menu:edit"
  | "menu:delete"
  | "billing:create"
  | "billing:edit"
  | "billing:view"
  | "users:manage"
  | "reports:view";

export type VegType = "Veg" | "Non-Veg";

export type OrderStatus = "New" | "Preparing" | "Ready" | "Completed" | "Cancelled";

export type PaymentMethod = "Cash" | "UPI" | "Card";

export interface UserProfile {
  id: string;
  displayName: string;
  email: string;
  platformRole: RoleName;
  emailVerified: boolean;
  twoFactorEnabled: boolean;
}

export interface RestaurantTenant {
  id: string;
  name: string;
  subdomain: string;
  plan: "Starter" | "Growth" | "Enterprise";
  status: "Active" | "Inactive";
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  primaryColor: string;
  accentColor: string;
  taxRatePct: number;
  currencySymbol: string;
  memberCount: number;
}

export interface MenuCategory {
  id: string;
  tenantId: string;
  name: string;
}

export interface MenuItem {
  id: string;
  tenantId: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  vegType: VegType;
  available: boolean;
  imageUrl?: string;
  soldCount: number;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface OrderLineItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  vegType: VegType;
}

export interface RestaurantOrder {
  id: string;
  orderNumber: string;
  tenantId: string;
  tableNumber: string;
  orderType: "Dine-In" | "Takeaway";
  items: OrderLineItem[];
  subtotal: number;
  discountPct: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  createdBy: string;
  createdAt: string;
}

export interface BillingTransaction {
  id: string;
  tenantId: string;
  orderId: string;
  orderNumber: string;
  amount: number;
  paymentMethod: PaymentMethod;
  status: "Paid" | "Refunded";
  cashierName: string;
  createdAt: string;
}

export interface TeamMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  role: RoleName;
  status: "Active" | "Inactive";
  permissions: PermissionKey[];
  joinedAt: string;
}

export interface PendingInvitation {
  id: string;
  tenantId: string;
  email: string;
  role: RoleName;
  invitedBy: string;
  sentAt: string;
  token: string;
}

export interface ActivityLog {
  id: string;
  tenantId: string;
  actorName: string;
  actorEmail: string;
  category: "Menu" | "Billing" | "Order" | "Permission" | "Auth" | "Settings";
  action: string;
  description: string;
  status: "Completed" | "Pending" | "In Progress";
  date: string;
}

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  description?: string;
}
