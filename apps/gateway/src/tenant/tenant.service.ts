import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { IncomingHttpHeaders } from 'http';
import { Tenant } from './tenant.entity';
import { Repository } from 'typeorm';
import * as jwt from 'jsonwebtoken';
import { IPayloadJWT } from './interfaces/payload.JWT';
import { CreateTenantDTO } from './dto/create-tenant.dto';
import { UpdateTenantDTO } from './dto/update-tenant.dto';
import { isValidSchemaName, normalizeSchemaName, quoteIdentifier } from './tenant.utils';

interface AuthorizedTenantRequest {
  tenant: Tenant;
  schemaName: string;
  userContext: jwt.JwtPayload;
}

interface AuthenticatedTenantToken {
  tenant: Tenant;
  schemaName: string;
  payload: jwt.JwtPayload;
}

@Injectable()
export class TenantService {
  constructor(
    @Inject('TENANT_REPOSITORY')
    private tenantRepository: Repository<Tenant>,
  ) {}

  async tenantCreate(createTenantDTO: CreateTenantDTO): Promise<Tenant> {
    const schemaName = this.resolveSchemaNameFromDto(createTenantDTO);

    const createdTenant = this.tenantRepository.create({
      ...createTenantDTO,
      schema_name: schemaName,
    });

    const tenant = await this.tenantRepository.save(createdTenant);
    await this.ensureSchema(schemaName);

    return tenant;
  }

  async findAll(): Promise<Tenant[]> {
    return this.tenantRepository.find({
      order: {
        created_at: 'DESC',
      },
    });
  }

  async findOne(id: string): Promise<Tenant> {
    const tenant = await this.tenantRepository.findOne({ where: { id } });

    if (!tenant) {
      throw new NotFoundException('Tenant not found');
    }

    return tenant;
  }

  async update(id: string, updateTenantDTO: UpdateTenantDTO): Promise<Tenant> {
    const tenant = await this.findOne(id);
    const currentSchemaName = this.resolveSchemaName(tenant);
    const nextSchemaName = this.resolveSchemaNameFromDto(updateTenantDTO, tenant);

    if (currentSchemaName !== nextSchemaName) {
      await this.renameSchema(currentSchemaName, nextSchemaName);
    } else {
      await this.ensureSchema(nextSchemaName);
    }

    const updatedTenant = this.tenantRepository.merge(tenant, {
      ...updateTenantDTO,
      schema_name: nextSchemaName,
    });

    return this.tenantRepository.save(updatedTenant);
  }

  async remove(id: string): Promise<{ id: string; deleted: true }> {
    const tenant = await this.findOne(id);
    const schemaName = this.resolveSchemaName(tenant);

    await this.tenantRepository.remove(tenant);
    await this.dropSchema(schemaName);

    return {
      id,
      deleted: true,
    };
  }

  async hasNoTenants(): Promise<boolean> {
    return (await this.tenantRepository.count()) === 0;
  }

  extractBearerToken(headers: IncomingHttpHeaders): string {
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

  async authenticateToken(token: string): Promise<AuthenticatedTenantToken> {
    const decoded = jwt.decode(token);

    if (!decoded || typeof decoded === 'string') {
      throw new UnauthorizedException('Invalid token');
    }

    const context = await this.authHandle(decoded as IPayloadJWT, token);

    return {
      tenant: context.tenant,
      schemaName: context.schemaName,
      payload: context.userContext,
    };
  }

  async authHandle(
    decoded: IPayloadJWT,
    token: string,
  ): Promise<AuthorizedTenantRequest> {
    if (!decoded?.domain) {
      throw new UnauthorizedException('Invalid token: domain not found');
    }

    const tenant = await this.tenantRepository.findOne({
      where: { domain: decoded.domain },
    });

    if (!tenant || !tenant.is_active) {
      throw new UnauthorizedException('Invalid token');
    }

    try {
      const verified = jwt.verify(token, tenant.jwt_secret);
      const userContext = this.ensureJwtPayload(verified);
      const schemaName = this.resolveSchemaName(tenant);
      return { tenant, schemaName, userContext };
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }

  async requestHandle(token: string): Promise<AuthorizedTenantRequest> {
    const decoded = jwt.decode(token) as IPayloadJWT | null;

    if (!decoded || typeof decoded === 'string') {
      throw new UnauthorizedException('Invalid token');
    }

    const context = await this.authHandle(decoded, token);
    await this.ensureSchema(context.schemaName);

    return context;
  }

  private ensureJwtPayload(value: string | jwt.JwtPayload): jwt.JwtPayload {
    if (!value || typeof value === 'string') {
      throw new UnauthorizedException('Invalid token payload');
    }

    return value;
  }

  private resolveSchemaName(tenant: Tenant): string {
    return tenant.schema_name || normalizeSchemaName(tenant.domain);
  }

  private resolveSchemaNameFromDto(
    tenantDto: Partial<CreateTenantDTO>,
    currentTenant?: Tenant,
  ): string {
    const rawSchemaName = tenantDto.schema_name?.trim();

    if (rawSchemaName) {
      this.assertValidSchemaName(rawSchemaName);
      return rawSchemaName;
    }

    const domain = tenantDto.domain || currentTenant?.domain;
    if (!domain) {
      throw new BadRequestException('domain is required to determine schema_name');
    }

    return normalizeSchemaName(domain);
  }

  private assertValidSchemaName(schemaName: string): void {
    if (!isValidSchemaName(schemaName)) {
      throw new BadRequestException(
        'schema_name must start with a letter and contain only letters, numbers and underscores',
      );
    }
  }

  private async ensureSchema(schemaName: string): Promise<void> {
    this.assertValidSchemaName(schemaName);
    await this.tenantRepository.query(
      `CREATE SCHEMA IF NOT EXISTS ${quoteIdentifier(schemaName)}`,
    );
  }

  private async renameSchema(fromSchema: string, toSchema: string): Promise<void> {
    this.assertValidSchemaName(fromSchema);
    this.assertValidSchemaName(toSchema);

    if (fromSchema === toSchema) {
      await this.ensureSchema(fromSchema);
      return;
    }

    const sourceSchemaExists = await this.tenantRepository.query(
      'SELECT schema_name FROM information_schema.schemata WHERE schema_name = $1',
      [fromSchema],
    );

    const targetSchemaExists = await this.tenantRepository.query(
      'SELECT schema_name FROM information_schema.schemata WHERE schema_name = $1',
      [toSchema],
    );

    if (targetSchemaExists.length > 0) {
      throw new BadRequestException('schema_name already exists');
    }

    if (sourceSchemaExists.length === 0) {
      await this.ensureSchema(toSchema);
      return;
    }

    await this.tenantRepository.query(
      `ALTER SCHEMA ${quoteIdentifier(fromSchema)} RENAME TO ${quoteIdentifier(toSchema)}`,
    );
  }

  private async dropSchema(schemaName: string): Promise<void> {
    this.assertValidSchemaName(schemaName);
    await this.tenantRepository.query(
      `DROP SCHEMA IF EXISTS ${quoteIdentifier(schemaName)} CASCADE`,
    );
  }
}
