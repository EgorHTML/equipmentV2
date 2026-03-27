import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ schema: 'public' })
export class Tenant {
  @ApiProperty({ format: 'uuid' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'acme.helpdeskeddy.local' })
  @Column('varchar', { length: 100, unique: true })
  domain: string;

  @ApiProperty({ example: 't_acme', nullable: true })
  @Column('varchar', { length: 63, unique: true, nullable: true })
  schema_name: string | null;

  @ApiProperty()
  @CreateDateColumn()
  created_at: Date;

  @ApiProperty()
  @UpdateDateColumn()
  updated_at: Date;

  @ApiProperty({ example: true })
  @Column({ default: true })
  is_active: boolean;

  @ApiProperty({ example: 'super-secret-signing-key' })
  @Column()
  jwt_secret: string;
}
