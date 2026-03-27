import { Inject, Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { buildTenantDataSourceOptions } from './connection-options';

@Injectable()
export class TenantSchemaService {
  private readonly initializedSchemas = new Set<string>();
  private readonly pendingInitializations = new Map<string, Promise<void>>();

  constructor(
    @Inject('DATA_SOURCE')
    private readonly dataSource: DataSource,
  ) {}

  private quoteIdentifier(identifier: string): string {
    return `"${identifier.replace(/"/g, '""')}"`;
  }

  validateSchemaName(schema: string): void {
    if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,62}$/.test(schema)) {
      throw new Error('Invalid tenant schema name');
    }
  }

  async ensureSchemaInitialized(schema: string): Promise<void> {
    if (!schema || this.initializedSchemas.has(schema)) {
      return;
    }

    this.validateSchemaName(schema);

    const existingTask = this.pendingInitializations.get(schema);
    if (existingTask) {
      await existingTask;
      return;
    }

    const initializationTask = this.initializeSchema(schema).catch((error) => {
      this.pendingInitializations.delete(schema);
      throw error;
    });

    this.pendingInitializations.set(schema, initializationTask);
    await initializationTask;
    this.pendingInitializations.delete(schema);
    this.initializedSchemas.add(schema);
  }

  private async initializeSchema(schema: string): Promise<void> {
    await this.dataSource.query(
      `CREATE SCHEMA IF NOT EXISTS ${this.quoteIdentifier(schema)}`,
    );

    const schemaDataSource = new DataSource({
      ...buildTenantDataSourceOptions(schema),
      synchronize: true,
    });

    await schemaDataSource.initialize();
    await schemaDataSource.destroy();
  }
}
