import { AppPermission, AppRole, ROLE_ALIASES, ROLE_PERMISSIONS } from './permissions.constants';

export interface RequestUserContext {
  payload: Record<string, unknown>;
  roles?: AppRole[];
  permissions?: AppPermission[];
}

export interface ResolvedAccess {
  roles: AppRole[];
  permissions: AppPermission[];
}

function normalizeRole(value: unknown): AppRole | null {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().toLowerCase();
  return ROLE_ALIASES[normalized] ?? null;
}

function collectStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is string => typeof item === 'string');
}

export function resolveAccess(payload: Record<string, unknown>): ResolvedAccess {
  const roles = new Set<AppRole>();
  const permissions = new Set<AppPermission>();

  const userRecord =
    payload.user && typeof payload.user === 'object'
      ? (payload.user as Record<string, unknown>)
      : undefined;

  const groupRecord =
    userRecord?.group && typeof userRecord.group === 'object'
      ? (userRecord.group as Record<string, unknown>)
      : undefined;

  const directRoles = [
    ...collectStringArray(payload.roles),
    ...collectStringArray(userRecord?.roles),
  ];

  for (const role of directRoles) {
    const normalizedRole = normalizeRole(role);
    if (normalizedRole) {
      roles.add(normalizedRole);
    }
  }

  if (
    payload.platform_admin === true ||
    userRecord?.platform_admin === true ||
    userRecord?.isPlatformAdmin === true
  ) {
    roles.add(AppRole.PLATFORM_ADMIN);
  }

  if (groupRecord?.type === 'staff') {
    roles.add(AppRole.EMPLOYEE);
  }

  if (roles.size === 0) {
    roles.add(AppRole.CLIENT);
  }

  const directPermissions = [
    ...collectStringArray(payload.permissions),
    ...collectStringArray(userRecord?.permissions),
  ];

  for (const permission of directPermissions) {
    if (Object.values(AppPermission).includes(permission as AppPermission)) {
      permissions.add(permission as AppPermission);
    }
  }

  for (const role of roles) {
    for (const permission of ROLE_PERMISSIONS[role]) {
      permissions.add(permission);
    }
  }

  return {
    roles: [...roles],
    permissions: [...permissions],
  };
}
