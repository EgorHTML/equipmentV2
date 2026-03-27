import { DataSourceOptions } from 'typeorm';
import { TENANT_ENTITIES } from './entities';

export function buildTenantDataSourceOptions(
  schema?: string,
): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.PG_HOST ?? 'postgres',
    port: Number(process.env.PG_PORT ?? 5432),
    username: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DB,
    schema,
    synchronize: false,
    entities: TENANT_ENTITIES,
  };
}
