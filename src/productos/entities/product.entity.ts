import { Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';

@Entity('productos')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  nombre: string;

  @Column({ type: 'text', nullable: true })
  descripcion?: string;

  @Column({ type: 'numeric', precision: 12, scale: 2, default: 0 })
  precio: number;

  @Column({ type: 'int', default: 0 })
  stock: number;

  @Index({ unique: true })
  @Column()
  sku: string; // código único del producto
}
