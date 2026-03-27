import { JwtPayload } from 'jsonwebtoken';

export interface IPayloadJWT extends JwtPayload {
  domain: string;
  plugin: { uniqueId: null | string };
  user: { id: number; name: string; group: { id: number; type: 'staff' | '' } };
}
