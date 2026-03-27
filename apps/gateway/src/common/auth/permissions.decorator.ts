import { SetMetadata } from '@nestjs/common';
import { GatewayPermission } from './permissions.constants';

export const GATEWAY_PERMISSIONS_KEY = 'gateway_permissions';

export const RequireGatewayPermissions = (...permissions: GatewayPermission[]) =>
  SetMetadata(GATEWAY_PERMISSIONS_KEY, permissions);
