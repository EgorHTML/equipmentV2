import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Equipment } from './equipment.entity';

@Entity({ name: 'equipment_company_links' })
@Unique(['equipment_id', 'company_id'])
export class EquipmentCompanyLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  equipment_id: string;

  @ManyToOne(() => Equipment, (equipment) => equipment.company_links, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column('varchar', { length: 120 })
  company_id: string;

  @Column('varchar', { length: 255, nullable: true })
  company_name: string | null;

  @CreateDateColumn()
  created_at: Date;
}
