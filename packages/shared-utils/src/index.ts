export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(message: string, statusCode = 500, code = 'INTERNAL_ERROR', details?: unknown) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function normalizeSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function buildTenantDatabaseName(tenantSlug: string): string {
  const normalized = normalizeSlug(tenantSlug).replace(/-/g, '_');
  if (!normalized) {
    throw new Error('Cannot derive database name from empty tenant slug');
  }
  return `tenantos_t_${normalized}`;
}
