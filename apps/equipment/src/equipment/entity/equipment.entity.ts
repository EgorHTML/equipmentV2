import { Category } from 'src/category/category.entity';
import { TicketEquipmentUsage } from 'src/ticket-usage/entity/ticket-equipment-usage.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { EquipmentCompanyLink } from './equipment-company-link.entity';
import { EquipmentUserLink } from './equipment-user-link.entity';

@Entity({ name: 'equipment' })
export class Equipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { nullable: true })
  parent_id: string | null;

  @Column('uuid')
  category_id: string;

  @ManyToOne(() => Equipment, (equipment) => equipment.children, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Equipment | null;

  @OneToMany(() => Equipment, (equipment) => equipment.parent)
  children: Equipment[];

  @ManyToOne(() => Category, (category) => category.equipment, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 120, nullable: true })
  serial_number: string | null;

  @Column('timestamptz', { nullable: true })
  warranty_end: Date | null;

  @Column('varchar', { length: 120, nullable: true })
  article: string | null;

  @Column('varchar', { length: 300, nullable: true })
  description: string | null;

  @Column('integer', { nullable: true })
  quantity_total: number | null;

  @Column('integer', { nullable: true })
  quantity_available: number | null;

  @OneToMany(() => EquipmentCompanyLink, (link) => link.equipment)
  company_links: EquipmentCompanyLink[];

  @OneToMany(() => EquipmentUserLink, (link) => link.equipment)
  user_links: EquipmentUserLink[];

  @OneToMany(() => TicketEquipmentUsage, (usage) => usage.equipment)
  ticket_usages: TicketEquipmentUsage[];

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
