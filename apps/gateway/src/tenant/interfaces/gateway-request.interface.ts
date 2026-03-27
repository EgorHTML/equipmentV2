import type { Request } from 'express';
import type { AuthResult } from './auth-result.interface';

export interface GatewayRequest extends Request {
  gatewayAuth?: AuthResult;
}
