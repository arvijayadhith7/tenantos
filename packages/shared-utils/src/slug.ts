const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,61}[a-z0-9])?$/;

export function normalizeSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function isValidSubdomain(slug: string): boolean {
  return SLUG_REGEX.test(slug);
}

export function buildTenantDatabaseName(tenantSlug: string): string {
  const normalized = normalizeSlug(tenantSlug).replace(/-/g, '_');
  if (!normalized) {
    throw new Error('Cannot derive database name from empty tenant slug');
  }
  return `tenantos_t_${normalized}`;
}
