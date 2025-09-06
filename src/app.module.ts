import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductosModule } from './productos/productos.module';
import { Product } from './productos/entities/product.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'postgres',
      database: 'inventario',
      entities: [Product],
      synchronize: true,
    }),
    ProductosModule,   // <- Asegúrate de que esté importado
  ],
})
export class AppModule {}
