import { Equipment } from 'src/equipment/entity/equipment.entity';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'categories' })
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('varchar', { length: 50 })
  name: string;

  @OneToMany(() => Equipment, (equipment) => equipment.category)
  equipment: Equipment[];
}
