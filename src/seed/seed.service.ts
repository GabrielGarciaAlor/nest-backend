import { Injectable } from '@nestjs/common';
import { ProductsService } from 'src/products/products.service';
import { initialData } from './data/seed-data';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/auth/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SeedService {

  constructor(
    private readonly productsService: ProductsService,
    @InjectRepository(User) private readonly userRepository: Repository<User>
  ){}

  async runSeed() {
    await this.deleteTables(); 

    const adminUser = await this.insertUsers();

    await this.insertNewProducts(adminUser);
    return `SEED EXECUTED`;
  }

  private async deleteTables() {
    //se deben eliminar en una orden por las relaciones y la integridad
    await this.productsService.deleteAllProducts();

    //borra todos los usuarios
    const queryBuilder = this.userRepository.createQueryBuilder();
    await queryBuilder
    .delete()
    .where({})
    .execute();
  }

  private async insertUsers() {
    const seedUsers = initialData.users;

    const users: User[] = [];

    seedUsers.forEach(user => {
      users.push(this.userRepository.create(user))
    });

   //mandar un arreglo de entidades es decir vamos a guardar todos los usuiarios previamente cargados
    const dbUsers = await this.userRepository.save(seedUsers);

    return dbUsers[0];
  }

  private async insertNewProducts(user: User) {
    await this.productsService.deleteAllProducts();

    const products = initialData.products;

    const insertPromises: any[] = [];

    products.forEach(product => {
      insertPromises.push( this.productsService.create(product,user) );
    });

    await Promise.all(insertPromises);

    return true;
  }
}
