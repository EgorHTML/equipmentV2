import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Category } from './category.entity';
import { TicketEquipmentUsage } from './ticket-equipment-usage.entity';

@Entity({ name: 'equipment' })
export class Equipment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid', { nullable: true })
  parent_id: string | null;

  @Column('uuid')
  category_id: string;

  @ManyToOne(() => Category, (category) => category.equipment)
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column('varchar', { length: 255 })
  name: string;

  @Column('varchar', { length: 120, nullable: true })
  serial_number: string | null;

  @Column('varchar', { length: 120, nullable: true })
  article: string | null;

  @OneToMany(() => TicketEquipmentUsage, (usage) => usage.equipment)
  ticket_usages: TicketEquipmentUsage[];
}
