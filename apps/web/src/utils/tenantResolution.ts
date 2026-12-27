import type { RestaurantTenant } from "../types";

export function extractEmailDomainLabel(email: string): string {
  const domain = email.trim().toLowerCase().split("@")[1] ?? "";
  return domain.split(".")[0] ?? "";
}

export function resolveTenantFromEmail(
  email: string,
  restaurants: RestaurantTenant[]
): RestaurantTenant | null {
  const domainLabel = extractEmailDomainLabel(email).replace(/[^a-z0-9]/g, "");
  if (!domainLabel) return null;

  return (
    restaurants.find((tenant) => {
      const sub = tenant.subdomain.toLowerCase().replace(/[^a-z0-9]/g, "");
      const nameSlug = tenant.name.toLowerCase().replace(/[^a-z0-9]/g, "");
      const tenantEmailLabel = extractEmailDomainLabel(tenant.email).replace(/[^a-z0-9]/g, "");
      return sub === domainLabel || nameSlug === domainLabel || tenantEmailLabel === domainLabel;
    }) ?? null
  );
}
