import { BadRequestException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Product } from './entities/product.entity';
import { PaginationDto } from '../common/dtos/pagination.dto';
import { validate as isUuid} from 'uuid';
import { ProductImage } from './entities';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class ProductsService {

  private readonly logger = new Logger('ProductsService');

  constructor(
    //inyectaremos nuestro repositorio que ya viene por defecto con TypeORM
    @InjectRepository(Product) private readonly productRepository: Repository<Product>,
    //Inyectamos nuestro repositorio de ProductImage
    @InjectRepository(ProductImage) private readonly productImageRepository: Repository<ProductImage>,
    //nos permite saber cual es la cadena de conexion de la bse de datos, sabe que usuario y todo lo demas
    private readonly dataSource: DataSource
  ) {}

  async create(createProductDto: CreateProductDto, user: User) {
      try {

        const { images = [], ...productDetails } = createProductDto;

        // if(!createProductDto.slug) {
        //   createProductDto.slug = createProductDto.title.toLowerCase().replaceAll(' ','_').replaceAll("'",'');
        // }else {
        //   createProductDto.slug = createProductDto.slug.toLowerCase().replaceAll(' ','_').replaceAll("'",'');
        // }

        //Esto crea una instancia del producto pero no la guarda en la base de datos
        //Como se esta creando instancias de product imagees dentro del product no hace falta especificar el producto, mas bien lo relaciona en automatico y le pone el proudctId
        const product = this.productRepository.create({
          ...productDetails,
          images: images.map( image => this.productImageRepository.create({ url: image })),
          user: user
        }); 

        //Esto guarda el producto en la base de datos
        //va salvar tanto el producto como las imagenes porque estan como combinadas
        await this.productRepository.save(product);

        return {...product, images }

      } catch (error) {
       this.handleDBExceptions(error);
      }
  }

  async findAll(paginationDto: PaginationDto) {

    const {limit = 10, offset = 0} = paginationDto;

    const products = await this.productRepository.find({
      take: limit,
      skip: offset,
      relations: {
        //ponemos el nombre de la relacion en este caso las images y el true es para decir que la llene o que la traiga
        images: true
      }
    });

    return products.map(product => ({
      ...product, 
      images: product.images?.map(img => img.url)
    }));  
  }

  async findOne(termino: string) {

    let product: Product | null;

    if(isUuid(termino)) {
      product = await this.productRepository.findOneBy({id: termino});
    }else {
      // product = await this.productRepository.findOneBy({slug: termino});
      const queryBuilder = this.productRepository.createQueryBuilder('prod');//poner un alias

      product = await queryBuilder
      .where(`UPPER(title) =:title or slug =:slug`, {
        title: termino.toUpperCase(),
        slug: termino.toLowerCase(),
      })
      .leftJoinAndSelect('prod.images','prodImages') //es para obtener las imagenes le decimos que lo una con la tabla de images apunta a relacion en este caso images
      .getOne();
    }

    if(!product) {
      throw new NotFoundException(`Product with id ${termino} not found`);
    }

    return product;
  }


  async findOnePlane(term: string) {
    const {images = [], ...prod } = await this.findOne(term);

    return {
      ...prod,
      images: images.map(img => img.url)
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto, user: User) {

    const { images, ...toUpdate } = updateProductDto;

    //le decimos buscate un producto por el id y adicionalmente carga todas las propiedades que esten en este updateProductDto
    //Esto no actualiza solo lo prepara para la actualizacion
    const product = await this.productRepository.preload({
      id: id,
      ...toUpdate
    });

    if(!product) throw new NotFoundException('No se encontro el producto que se desea actualizar');

    //Create qyert runer nos permite ver si algunos de lo procesos que hagamos falla poder reviertir todo
    //permite hacer como un rolback en base de datos si algun inser o update o lo que sea falla
    const queryRuner = this.dataSource.createQueryRunner();

    //Conectar el queryRunner a la base de datos
    await queryRuner.connect();
    //Iniciar transacion del query Runner
    await queryRuner.startTransaction();

    try {

      if(images) {
        //borra todos los registros cuya columna productId sea igual al id
        //en lugar de poner productId solo se puede poner product porque tiene que ver con la relacion no tanto el campo
        await queryRuner.manager.delete(ProductImage, { product: {id: id}});

        //creamos el objeto a guardar de las imagenes
        product.images = images.map(
          img => this.productImageRepository.create({url: img})
        );
      } else {
        product.images = await this.productImageRepository.findBy({product: {id}})
      }

      //guardar el user que esta actualizando
      product.user = user;

      //cuando usamos el queryRunner.manager no impacta la base de datos todavia lo que nos va permitir hacer el rolback
      await queryRuner.manager.save(product);

      //ahora si aplicamos el commit de la transaccion es decir si no ha dado ningun eror lo anterior ahora si inserta
      await queryRuner.commitTransaction();
      //se podria decir que con este apagamos el queryRunner tendriamos que volver a conectarnos
      await queryRuner.release();

      // await this.productRepository.save(product); 
      return this.findOnePlane(id);
      // return product;
    } catch (error) {
      //aqui hacemos un rolback en caso de que alguna cosa falle
      await queryRuner.rollbackTransaction();
      //lo limpiamos
      await queryRuner.release();

      this.handleDBExceptions(error);
    }

  }

  async remove(id: string) {
    const product = await this.findOne(id);

    await this.productRepository.remove(product);
  }


  private handleDBExceptions(error:any){
    if(error.code === '23505'){ //código de error de violación de clave única en Postgres
      throw new BadRequestException('Product with this title or slug already exists');
    }

    this.logger.error(error);

    throw new InternalServerErrorException('Unexpected error, check server logs');
  }

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');

    try {
      return await query
      .delete()
      .where({})//si no se le manda ninguna condicion elimina todo
      .execute();
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

}
