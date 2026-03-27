import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { AppPermission } from './permissions.constants';
import type { TenantRequest } from 'src/tenant/tenant.interfaces';
import { resolveAccess } from './user-context.utils';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<AppPermission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<TenantRequest>();

    if (!request.userContext?.payload) {
      throw new UnauthorizedException('Missing forwarded user context');
    }

    const access = resolveAccess(request.userContext.payload);
    request.userContext.roles = access.roles;
    request.userContext.permissions = access.permissions;

    const hasAllPermissions = requiredPermissions.every((permission) =>
      access.permissions.includes(permission),
    );

    if (!hasAllPermissions) {
      throw new ForbiddenException('You do not have enough permissions');
    }

    return true;
  }
}
