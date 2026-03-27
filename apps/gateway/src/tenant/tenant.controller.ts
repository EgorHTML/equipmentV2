import {
  All,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiExcludeEndpoint,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import type { Request, Response } from 'express';
import { CreateTenantDTO } from './dto/create-tenant.dto';
import { UpdateTenantDTO } from './dto/update-tenant.dto';
import { Tenant } from './tenant.entity';
import { resolveServiceBaseUrl } from '../router/service-router';

@ApiTags('tenants')
@Controller()
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get('/health')
  @ApiOperation({ summary: 'Проверка состояния gateway' })
  health() {
    return {
      ok: true,
      service: 'gateway',
    };
  }

  @Get('/admin/tenants')
  @ApiExcludeEndpoint()
  adminTenantsPage(@Res() res: Response) {
    return res.redirect('/admin/tenants/');
  }

  @Post('/tenant')
  @ApiOperation({ summary: 'Создать tenant' })
  @ApiResponse({ status: 201, type: Tenant })
  createTenant(@Body() createTenantDTO: CreateTenantDTO): Promise<Tenant> {
    return this.tenantService.tenantCreate(createTenantDTO);
  }

  @Get('/tenant')
  @ApiOperation({ summary: 'Получить список tenants' })
  getTenants(): Promise<Tenant[]> {
    return this.tenantService.findAll();
  }

  @Get('/tenant/:id')
  @ApiOperation({ summary: 'Получить tenant по id' })
  getTenant(@Param('id', ParseUUIDPipe) id: string): Promise<Tenant> {
    return this.tenantService.findOne(id);
  }

  @Patch('/tenant/:id')
  @ApiOperation({ summary: 'Обновить tenant по id' })
  updateTenant(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDTO: UpdateTenantDTO,
  ): Promise<Tenant> {
    return this.tenantService.update(id, updateTenantDTO);
  }

  @Delete('/tenant/:id')
  @ApiOperation({ summary: 'Удалить tenant по id' })
  deleteTenant(@Param('id', ParseUUIDPipe) id: string) {
    return this.tenantService.remove(id);
  }

  @All('*')
  @ApiExcludeEndpoint()
  async handleRequest(
    @Req() req: Request,
    @Res() res: Response,
    @Headers() headers: Record<string, string | string[] | undefined>,
  ): Promise<void> {
    const token = this.extractToken(headers);
    const requestContext = await this.tenantService.requestHandle(token);

    const targetBaseUrl = resolveServiceBaseUrl(req.originalUrl || req.url);
    const targetUrl = new URL(
      req.originalUrl || req.url,
      targetBaseUrl,
    ).toString();

    const forwardHeaders: Record<string, string> = {};

    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          forwardHeaders[key] = value.join(', ');
        } else {
          forwardHeaders[key] = value.toString();
        }
      }
    }

    forwardHeaders['x-tenant-schema'] = requestContext.schemaName;
    const serializedUserContext = JSON.stringify(requestContext.userContext);
    forwardHeaders['x-user-context'] = Buffer.from(
      serializedUserContext,
      'utf8',
    ).toString('base64url');
    forwardHeaders['host'] = new URL(targetBaseUrl).host;
    delete forwardHeaders['content-length'];

    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body =
      hasBody && req.body !== undefined ? JSON.stringify(req.body) : undefined;

    try {
      const response = await fetch(targetUrl, {
        method: req.method,
        headers: forwardHeaders,
        body,
      });

      response.headers.forEach((value, key) => {
        res.setHeader(key, value);
      });

      res.status(response.status);

      if (response.status === 204) {
        res.send();
        return;
      }

      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data: unknown = await response.json();
        res.json(data);
        return;
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      res.send(buffer);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to forward request';
      res.status(500).json({ error: errorMessage, targetUrl });
    }
  }

  private extractToken(headers: { authorization?: string | string[] }): string {
    const authHeader = headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header missing');
    }

    const authString = Array.isArray(authHeader) ? authHeader[0] : authHeader;
    const [type, token] = authString.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    return token;
  }
}
