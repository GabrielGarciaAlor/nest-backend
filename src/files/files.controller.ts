import { Controller, Get, Post, Body, Patch, Param, Delete, UploadedFile, UseInterceptors, BadRequestException, Res } from '@nestjs/common';
import { FilesService } from './files.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { fileFilter } from './helpers/fileFilter.helper';
import { diskStorage } from 'multer';
import { fileNamer } from './helpers/fileName.helper copy';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Files')// del swagger
@Controller('files')
export class FilesController {
  constructor(
    private readonly configServe: ConfigService,
    private readonly filesService: FilesService
  ) {}


  @Get('product/:imageName')
  findProductImage(
    @Res() res: Response, //es la respuesta de nest, le decimos a neste que nosotros tomaremos el control de la respuesta manualmente asi que nest ya no lo haria
    @Param('imageName') imageName: string 
  ) {

    const path = this.filesService.getStaticProductImage(imageName);

    //Regresamos una respuesta personalizada
    // res.status(403).json({
    //   ok: false,
    //   path: path
    // })

    //regresar el archivo que este en ese pathr
    res.sendFile(path);

    return path;
  }

  @Post('product')
  //Nos sirve para indicar el nombre de la propiedad que va llegar y para filtar que solo nos mande imagenes
  @UseInterceptors(FileInterceptor('file',{
    fileFilter: fileFilter,
    // limits: {fileSize: 1000}
    storage: diskStorage({
      destination: './static/uploads', //la carpeta donde quioer almacenar en nuestro file system,
      filename: fileNamer
    }) //indicar donde almacenar los archivos
  }))
  uploadFile(@UploadedFile() file: Express.Multer.File) {

    if(!file) {
      throw new BadRequestException('No se acepto el archivo a subir, asegurese de que sea una imagen');
    }

    const secureUrl = `${this.configServe.get('HOST_API')}/files/product/${file.filename}`;

    // return file
    return { secureUrl }
  }
  
 
}
