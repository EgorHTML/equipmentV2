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

@Entity({ name: 'equipment_user_links' })
@Unique(['equipment_id', 'user_id'])
export class EquipmentUserLink {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  equipment_id: string;

  @ManyToOne(() => Equipment, (equipment) => equipment.user_links, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'equipment_id' })
  equipment: Equipment;

  @Column('varchar', { length: 120 })
  user_id: string;

  @Column('varchar', { length: 255, nullable: true })
  user_name: string | null;

  @Column('varchar', { length: 255, nullable: true })
  user_email: string | null;

  @CreateDateColumn()
  created_at: Date;
}
