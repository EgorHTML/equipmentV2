import { DataSource } from 'typeorm';
import { buildTenantDataSourceOptions } from './connection-options';

export const databaseProviders = [
  {
    provide: 'DATA_SOURCE',
    useFactory: async () => {
      const dataSource = new DataSource(buildTenantDataSourceOptions());
      return dataSource.initialize();
    },
  },
];
