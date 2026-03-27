import type { IPayloadJWT } from './payload.JWT';
import type { Tenant } from '../tenant.entity';

export interface AuthResult {
  token: string;
  payload: IPayloadJWT;
  tenant: Tenant;
}
