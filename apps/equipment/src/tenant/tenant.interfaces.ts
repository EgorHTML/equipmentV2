import type { Request } from 'express';
import type { EntityManager } from 'typeorm';
import type { RequestUserContext } from 'src/common/auth/user-context.utils';

export interface TenantRequest extends Request {
  tenantSchema?: string;
  tenantEm?: EntityManager;
  userContext?: RequestUserContext;
}
