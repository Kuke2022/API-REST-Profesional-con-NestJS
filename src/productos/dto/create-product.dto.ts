import { IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsString()
  descripcion?: string;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  precio: number;

  @IsNumber()
  @Type(() => Number)
  @Min(0)
  stock: number;

  @IsString()
  @IsNotEmpty()
  sku: string;
}
