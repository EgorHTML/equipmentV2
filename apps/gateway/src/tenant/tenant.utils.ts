export const SCHEMA_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const POSTGRES_IDENTIFIER_MAX_LENGTH = 63;

export function normalizeSchemaName(value: string): string {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  const prefixed = /^[a-z]/.test(normalized) ? normalized : `t_${normalized}`;
  const fallback = prefixed.length > 0 ? prefixed : 'tenant_default';

  return fallback.slice(0, POSTGRES_IDENTIFIER_MAX_LENGTH);
}

export function isValidSchemaName(value: string): boolean {
  return SCHEMA_NAME_PATTERN.test(value);
}

export function quoteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}
