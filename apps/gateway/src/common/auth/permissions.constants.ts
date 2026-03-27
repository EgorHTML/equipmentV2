export enum GatewayPermission {
  MANAGE_TENANTS = 'tenant:manage',
}

export enum GatewayRole {
  CLIENT = 'client',
  EMPLOYEE = 'employee',
  PLATFORM_ADMIN = 'platform_admin',
}

export const GATEWAY_ROLE_PERMISSIONS: Record<GatewayRole, GatewayPermission[]> = {
  [GatewayRole.CLIENT]: [],
  [GatewayRole.EMPLOYEE]: [],
  [GatewayRole.PLATFORM_ADMIN]: [GatewayPermission.MANAGE_TENANTS],
};

export const ROLE_ALIASES: Record<string, GatewayRole> = {
  client: GatewayRole.CLIENT,
  customer: GatewayRole.CLIENT,
  user: GatewayRole.CLIENT,
  employee: GatewayRole.EMPLOYEE,
  staff: GatewayRole.EMPLOYEE,
  support: GatewayRole.EMPLOYEE,
  admin: GatewayRole.PLATFORM_ADMIN,
  platform_admin: GatewayRole.PLATFORM_ADMIN,
  platformadmin: GatewayRole.PLATFORM_ADMIN,
  platform: GatewayRole.PLATFORM_ADMIN,
};
