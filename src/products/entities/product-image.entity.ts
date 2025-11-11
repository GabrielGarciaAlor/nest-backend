import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Product } from "./product.entity";


@Entity({name: 'product_images'})
export class ProductImage {
    
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column('text')
    url: string;

    //Aqui se hace la relacion la tabla de product , un monton de imagenes pueden tener un unico producto
    @ManyToOne(
        () => Product,
        (product) => product.images,
        {onDelete: 'CASCADE'}//va permitir borrar la imagen en cascada cuando se elimine un product de la tabla product
    )
    product: Product
}