import { DataSource } from 'typeorm';
import { Tenant } from 'src/tenant/tenant.entity';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      const dataSource = new DataSource({
        type: 'postgres',
        host: process.env.PG_HOST ?? 'postgres',
        port: Number(process.env.PG_PORT ?? 5432),
        username: process.env.PG_USER,
        password: process.env.PG_PASSWORD,
        database: process.env.PG_DB,
        schema: 'public',
        synchronize: true,
        entities: [Tenant],
      });

      const connection = await dataSource.initialize();
      await connection.query('CREATE SCHEMA IF NOT EXISTS public');
      return connection;
    },
  },
];
