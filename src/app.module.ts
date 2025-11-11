import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from './products/products.module';
import { CommonModule } from './common/common.module';
import { SeedModule } from './seed/seed.module';
import { FilesModule } from './files/files.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { MessagesWsModule } from './messages-ws/messages-ws.module';

@Module({
  imports: [
    // Load environment variables esta configuracion nos permite usar variables de entorno para configurar la aplicacion o conectar nest con POSTGRES
    ConfigModule.forRoot(),

    // Configuracion de TypeORM para conectar con la base de datos Postgres
    TypeOrmModule.forRoot({
      ssl: process.env.STAGE === 'prod', //configuracion del ssl para subir nuestra base de datos a neon
      type: 'postgres',
      host: process.env.DB_HOST,
      port: +process.env.DB_PORT!,
      database: process.env.DB_NAME,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      autoLoadEntities: true, // esto carga automaticamente las entidades que creemos
      synchronize: true, // never use TRUE in production!
    }),

    //para servir la carpeta public statica que tendra las imagenes
    ServeStaticModule.forRoot({
      rootPath: join(__dirname,'..','public')
    }),

    ProductsModule,

    CommonModule,

    SeedModule,

    FilesModule,

    AuthModule,

    MessagesWsModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
