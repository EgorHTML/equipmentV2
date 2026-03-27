export enum AppPermission {
  CATEGORY_READ = 'category:read',
  CATEGORY_WRITE = 'category:write',
  EQUIPMENT_READ = 'equipment:read',
  EQUIPMENT_CREATE = 'equipment:create',
  EQUIPMENT_UPDATE = 'equipment:update',
  EQUIPMENT_DELETE = 'equipment:delete',
  EQUIPMENT_IMPORT = 'equipment:import',
  EQUIPMENT_EXPORT = 'equipment:export',
  TICKET_USAGE_READ = 'ticket-usage:read',
  TICKET_USAGE_WRITE = 'ticket-usage:write',
  REPORT_READ = 'report:read',
  REPORT_EXPORT = 'report:export',
}

export enum AppRole {
  CLIENT = 'client',
  EMPLOYEE = 'employee',
  PLATFORM_ADMIN = 'platform_admin',
}

export const ROLE_PERMISSIONS: Record<AppRole, AppPermission[]> = {
  [AppRole.CLIENT]: [
    AppPermission.CATEGORY_READ,
    AppPermission.EQUIPMENT_READ,
    AppPermission.TICKET_USAGE_READ,
  ],
  [AppRole.EMPLOYEE]: [
    AppPermission.CATEGORY_READ,
    AppPermission.EQUIPMENT_READ,
    AppPermission.EQUIPMENT_CREATE,
    AppPermission.EQUIPMENT_UPDATE,
    AppPermission.EQUIPMENT_EXPORT,
    AppPermission.TICKET_USAGE_READ,
    AppPermission.TICKET_USAGE_WRITE,
    AppPermission.REPORT_READ,
    AppPermission.REPORT_EXPORT,
  ],
  [AppRole.PLATFORM_ADMIN]: Object.values(AppPermission),
};

export const ROLE_ALIASES: Record<string, AppRole> = {
  client: AppRole.CLIENT,
  customer: AppRole.CLIENT,
  user: AppRole.CLIENT,
  employee: AppRole.EMPLOYEE,
  staff: AppRole.EMPLOYEE,
  support: AppRole.EMPLOYEE,
  admin: AppRole.PLATFORM_ADMIN,
  platform_admin: AppRole.PLATFORM_ADMIN,
  platformadmin: AppRole.PLATFORM_ADMIN,
  platform: AppRole.PLATFORM_ADMIN,
};
