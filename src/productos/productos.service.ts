import { ConflictException, Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { SearchProductsDto } from './dto/search-products.dto';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Product)
    private readonly repo: Repository<Product>,
  ) {}

  async create(dto: CreateProductDto): Promise<Product> {
    const exists = await this.repo.findOne({ where: { sku: dto.sku } });
    if (exists) throw new ConflictException('SKU ya existe');

    const product = this.repo.create(dto);
    return this.repo.save(product);
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.repo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async update(id: string, dto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);

    if (dto.sku && dto.sku !== product.sku) {
      const exists = await this.repo.findOne({ where: { sku: dto.sku } });
      if (exists) throw new ConflictException('SKU ya existe');
    }

    if (dto.stock !== undefined && dto.stock < 0) {
      throw new BadRequestException('El stock no puede ser negativo');
    }

    Object.assign(product, dto);
    return this.repo.save(product);
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    if (product.stock > 0) {
      throw new ConflictException('No se puede eliminar producto con stock > 0');
    }
    await this.repo.delete(id);
  }

  async search(dto: SearchProductsDto) {
    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const skip = (page - 1) * limit;

    const qb = this.repo.createQueryBuilder('p');

    if (dto.filters) {
      const f = dto.filters as any;
      if (f.id) qb.andWhere('p.id = :id', { id: f.id });
      if (f.nombre) qb.andWhere('LOWER(p.nombre) LIKE :nombre', { nombre: `%${f.nombre.toLowerCase()}%` });
      if (f.descripcion) qb.andWhere('LOWER(p.descripcion) LIKE :descripcion', { descripcion: `%${f.descripcion.toLowerCase()}%` });
      if (f.sku) qb.andWhere('p.sku = :sku', { sku: f.sku });
    }

    const allowedSort = ['nombre', 'precio', 'stock', 'sku', 'id'];
    const sortBy = allowedSort.includes(dto.sortBy ?? '') ? dto.sortBy : 'nombre';
    const order = (dto.order ?? 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    qb.orderBy(`p.${sortBy}`, order as 'ASC' | 'DESC');

    qb.skip(skip).take(limit);

    const [items, total] = await qb.getManyAndCount();

    return {
      data: items,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalItems: total,
    };
  }
}
