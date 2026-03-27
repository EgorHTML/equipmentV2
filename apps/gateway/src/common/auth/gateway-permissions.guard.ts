import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GATEWAY_PERMISSIONS_KEY } from './permissions.decorator';
import { GatewayPermission } from './permissions.constants';
import { resolveGatewayUser } from './user-context.utils';
import { TenantService } from 'src/tenant/tenant.service';

@Injectable()
export class GatewayPermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tenantService: TenantService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<
      GatewayPermission[]
    >(GATEWAY_PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      method: string;
      path: string;
    }>();

    if (
      request.method === 'POST' &&
      (request.path === '/tenant' || request.path === '/tenants') &&
      (await this.tenantService.hasNoTenants())
    ) {
      return true;
    }

    const token = this.tenantService.extractBearerToken(request.headers);
    const authResult = await this.tenantService.authenticateToken(token);
    const resolvedUser = resolveGatewayUser(authResult.payload);

    const hasAllPermissions = requiredPermissions.every((permission) =>
      resolvedUser.permissions.includes(permission),
    );

    if (!hasAllPermissions) {
      if (!resolvedUser.permissions.length) {
        throw new UnauthorizedException('Token does not contain permissions');
      }
      throw new ForbiddenException('You do not have enough permissions');
    }

    return true;
  }
}
