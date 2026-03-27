import { All, Controller, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { GatewayPermissionsGuard } from '../common/auth/gateway-permissions.guard';
import type { GatewayRequest } from './interfaces/gateway-request.interface';
import { TenantService } from './tenant.service';
import { resolveServiceBaseUrl } from '../router/service-router';
import { normalizeSchemaName } from './tenant.utils';

@Controller()
@UseGuards(GatewayPermissionsGuard)
export class ProxyController {
  constructor(private readonly tenantService: TenantService) {}

  @All('*')
  async proxy(
    @Req() request: GatewayRequest,
    @Res() response: Response,
  ): Promise<void> {
    const authResult =
      request.gatewayAuth ??
      (await this.tenantService.authenticateToken(
        this.tenantService.extractBearerToken(request.headers),
      ));

    const targetBaseUrl = resolveServiceBaseUrl(request.originalUrl || request.url);
    const targetUrl = new URL(
      request.originalUrl || request.url,
      targetBaseUrl,
    ).toString();

    const forwardHeaders: Record<string, string> = {};
    for (const [key, value] of Object.entries(request.headers)) {
      if (value === undefined || value === null) {
        continue;
      }
      if (key === 'host' || key === 'content-length') {
        continue;
      }
      forwardHeaders[key] = Array.isArray(value) ? value.join(', ') : value;
    }

    forwardHeaders['x-tenant-schema'] =
      authResult.tenant.schema_name ?? normalizeSchemaName(authResult.tenant.domain);
    forwardHeaders['x-user-context'] = Buffer.from(
      JSON.stringify(authResult.payload),
      'utf8',
    ).toString('base64url');

    let body: string | undefined;
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      if (typeof request.body === 'string') {
        body = request.body;
      } else if (
        request.body !== undefined &&
        typeof request.body === 'object' &&
        Object.keys(request.body).length > 0
      ) {
        forwardHeaders['content-type'] =
          forwardHeaders['content-type'] ?? 'application/json';
        body = JSON.stringify(request.body);
      }
    }

    const proxiedResponse = await fetch(targetUrl, {
      method: request.method,
      headers: forwardHeaders,
      body,
      redirect: 'manual',
    });

    proxiedResponse.headers.forEach((value, key) => {
      if (key !== 'transfer-encoding' && key !== 'content-encoding') {
        response.setHeader(key, value);
      }
    });

    response.status(proxiedResponse.status);
    const data = Buffer.from(await proxiedResponse.arrayBuffer());
    response.send(data);
  }
}
