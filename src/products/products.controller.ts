import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';
import { Auth, GetUser } from 'src/auth/decorators';
import { User } from 'src/auth/entities/user.entity';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { Product } from './entities';

@ApiTags('Products') //parte del swagger para categorizar
@Controller('products')
@Auth()//si lo definimos a nivel de controlador cualquiera que utilice estas rutas debe estar autenticado para usar este guard del auth se debe importar el authModule
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiResponse({status: 201,description: 'Producto creado con exito!!', type: Product})
  @ApiResponse({status: 400,description: 'Bad Request!!'})
  @ApiResponse({status: 403,description: 'Forbidden, error con el token!!'})
  create(
    @Body() createProductDto: CreateProductDto,
    @GetUser() user: User
  
  ) {
    return this.productsService.create(createProductDto, user);
  }

  @Get()
  //los query para la pagination y para lo que se ocupe 
  findAll(@Query() paginationDto: PaginationDto) {
    return this.productsService.findAll(paginationDto);
  }

  @Get(':termino')
  findOne(@Param('termino') termino: string) {
    return this.productsService.findOnePlane(termino);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string, @Body() updateProductDto: UpdateProductDto,
    @GetUser() user: User
  ) {
    return this.productsService.update(id, updateProductDto,user);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.productsService.remove(id);
  }
} 
