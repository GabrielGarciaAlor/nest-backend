
import { v4 as uuid } from 'uuid';

export const fileNamer = (req: Express.Request, file: Express.Multer.File, callback: Function ) => {
    //Esto es para aceptar o no un archivo no va lanzar una excepcion en nest
    if(!file) return callback(new Error('File is Empty'), false);

    const fileExtension = file.mimetype.split('/')[1];

    const fileName = `${uuid()}.${fileExtension}`;

    return callback(null, fileName);
}