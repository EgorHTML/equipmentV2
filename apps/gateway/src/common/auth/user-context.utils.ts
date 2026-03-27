import type { JwtPayload } from 'jsonwebtoken';
import {
  GatewayPermission,
  GatewayRole,
  GATEWAY_ROLE_PERMISSIONS,
  ROLE_ALIASES,
} from './permissions.constants';

export interface GatewayResolvedUser {
  payload: JwtPayload;
  roles: GatewayRole[];
  permissions: GatewayPermission[];
}

function normalizeRole(value: unknown): GatewayRole | null {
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

export function resolveGatewayUser(payload: JwtPayload): GatewayResolvedUser {
  const roleSet = new Set<GatewayRole>();
  const permissionSet = new Set<GatewayPermission>();

  const directRoles = [
    ...collectStringArray((payload as Record<string, unknown>).roles),
    ...collectStringArray(
      (payload as Record<string, unknown>).user &&
        typeof (payload as Record<string, unknown>).user === 'object'
        ? ((payload as Record<string, unknown>).user as Record<string, unknown>)
            .roles
        : undefined,
    ),
  ];

  for (const role of directRoles) {
    const normalized = normalizeRole(role);
    if (normalized) {
      roleSet.add(normalized);
    }
  }

  const userRecord =
    (payload as Record<string, unknown>).user &&
    typeof (payload as Record<string, unknown>).user === 'object'
      ? ((payload as Record<string, unknown>).user as Record<string, unknown>)
      : undefined;

  const groupRecord =
    userRecord?.group && typeof userRecord.group === 'object'
      ? (userRecord.group as Record<string, unknown>)
      : undefined;

  if (
    (payload as Record<string, unknown>).platform_admin === true ||
    userRecord?.platform_admin === true ||
    userRecord?.isPlatformAdmin === true
  ) {
    roleSet.add(GatewayRole.PLATFORM_ADMIN);
  }

  if (groupRecord?.type === 'staff') {
    roleSet.add(GatewayRole.EMPLOYEE);
  }

  if (roleSet.size === 0) {
    roleSet.add(GatewayRole.CLIENT);
  }

  const directPermissions = [
    ...collectStringArray((payload as Record<string, unknown>).permissions),
    ...collectStringArray(userRecord?.permissions),
  ];

  for (const permission of directPermissions) {
    if (
      Object.values(GatewayPermission).includes(permission as GatewayPermission)
    ) {
      permissionSet.add(permission as GatewayPermission);
    }
  }

  for (const role of roleSet) {
    for (const permission of GATEWAY_ROLE_PERMISSIONS[role]) {
      permissionSet.add(permission);
    }
  }

  return {
    payload,
    roles: [...roleSet],
    permissions: [...permissionSet],
  };
}
