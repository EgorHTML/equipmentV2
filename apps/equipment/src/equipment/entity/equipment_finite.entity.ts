import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Equipment_finite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  quantity: number;
}
