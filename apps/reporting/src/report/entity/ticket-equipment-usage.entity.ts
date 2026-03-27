import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Equipment } from './equipment.entity';

@Entity({ name: 'ticket_equipment_usages' })
export class TicketEquipmentUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  equipment_id: string;

  @ManyToOne(() => Equipment, (equipment) => equipment.ticket_usages)
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column('varchar', { length: 120 })
  ticket_id: string;

  @Column('text', { nullable: true })
  ticket_url: string | null;

  @Column('varchar', { length: 255, nullable: true })
  department: string | null;

  @Column('varchar', { length: 120, nullable: true })
  status: string | null;

  @Column('integer')
  quantity_used: number;

  @Column('timestamptz')
  ticket_created_at: Date;

  @Column('varchar', { length: 120, nullable: true })
  company_id: string | null;

  @Column('varchar', { length: 255, nullable: true })
  company_name: string | null;

  @Column('varchar', { length: 120, nullable: true })
  creator_id: string | null;

  @Column('varchar', { length: 255, nullable: true })
  creator_name: string | null;

  @Column('varchar', { length: 255, nullable: true })
  creator_email: string | null;

  @Column('varchar', { length: 120, nullable: true })
  executor_id: string | null;

  @Column('varchar', { length: 255, nullable: true })
  executor_name: string | null;

  @Column('varchar', { length: 255, nullable: true })
  executor_email: string | null;

  @Column('timestamptz')
  linked_at: Date;
}
