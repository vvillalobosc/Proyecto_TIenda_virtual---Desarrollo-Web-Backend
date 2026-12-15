import { join } from 'path';

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';

import { ProductsModule } from './products/products.module';
import { CommonModule } from './common/common.module';
import { SeedModule } from './seed/seed.module';
import { FilesModule } from './files/files.module';
import { AuthModule } from './auth/auth.module';
import { MessagesWsModule } from './messages-ws/messages-ws.module';
import { OrdersModule } from './orders/orders.module';
import { UsersModule } from './users/users.module';

const databaseUrl = process.env.DATABASE_URL;
const useSsl = process.env.STAGE === 'prod' || Boolean(databaseUrl);

@Module({
  imports: [
    ConfigModule.forRoot(),

    TypeOrmModule.forRoot({
      type: 'postgres',
      ...(databaseUrl
        ? { url: databaseUrl }
        : {
            host: process.env.DB_HOST,
            port: +process.env.DB_PORT,
            database: process.env.DB_NAME,
            username: process.env.DB_USERNAME,
            password: process.env.DB_PASSWORD,
          }),
      ssl: process.env.STAGE === 'prod',
      extra: {
        ssl: useSsl ? { rejectUnauthorized: false } : null,
      },
      autoLoadEntities: true,
      synchronize: process.env.STAGE !== 'prod',
    }),

    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
    }),

    ProductsModule,

    CommonModule,

    SeedModule,

    FilesModule,

    AuthModule,

    MessagesWsModule,

    OrdersModule,

    UsersModule,
  ],
})
export class AppModule {}
