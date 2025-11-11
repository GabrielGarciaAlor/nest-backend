import { BeforeInsert, BeforeUpdate, Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { ProductImage } from "./product-image.entity";
import { User } from '../../auth/entities/user.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({name: 'products'})
export class Product {

    @ApiProperty({
        example: '7042dcbc-9108-4f6f-ad27-bc52c429a6d4',
        description: 'Product ID',
        uniqueItems: true
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example: 'T-shirt Teslo',
        description: 'Product title',
        uniqueItems: true
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column('text' ,{unique:true})
    title: string;

    @ApiProperty({
        example: 0,
        description: 'Product price'
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column('float',{default:0})
    price: number;

    @ApiProperty({
        example: 'esta es una descripcion',
        description: 'Product descripcion',
        default: null
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column({
        type: 'text',
        nullable: true
    })
    description: string;

    @ApiProperty({
        example: 't_shirt_teslo',
        description: 'Product SLUG',
        uniqueItems: true
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column({
        type: 'text',
        unique: true
    })
    slug: string;

    @ApiProperty({
        example: 10,
        description: 'Product stock',
        default: 0
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column('int',{default:0})
    stock: number;

    @ApiProperty({
        example: ['XL','M','XS'],
        description: 'Product sizes',
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column('text',{
        array: true
    })
    sizes: string[];

    @ApiProperty({
        example: 'man',
        description: 'Product gender',
        uniqueItems: true
    }) //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column('text')
    gender: string;

    @ApiProperty() //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @Column({
        type: 'text',
        array: true,
        default: []
    })
    tags: string[];

    //Aqui agregaremos la relacion con la tabla product-image que va ser un uno a muchos
    //Dentro del parentesis le vamos a decir como se va conectar con la otra tabla
    @ApiProperty() //sirve para indicarle a swagger que este es parte de una respuesta que es una propiedad de product
    @OneToMany(
        () => ProductImage,
        (productImage) => productImage.product,
        {
            cascade: true,//ayuda a liminar las imagenes que esten asociadas a ese producto que se elimine
            eager: true//ayuda para obtener la relacion medinate el findbyone es decir cuando buscar por un prodcuto, cada vez que usemos un metodo find va cargar las imageenes en automatico
        }
    )
    images?: ProductImage[];


    //Esto nos permite realizar algo antes de insertar
    @BeforeInsert()
    checkSlugInsert() {
        if(!this.slug){
            this.slug = this.title;
        }

        this.slug = this.slug.toLocaleLowerCase().replaceAll(' ','_').replaceAll("'",'');
    }

    //Esto nos permite realizar algo antes de acutalizar
    @BeforeUpdate()
    checkSlugUpdate() {
        this.slug = this.slug.toLocaleLowerCase().replaceAll(' ','_').replaceAll("'",'');
    }

    //crear la relacion con la tabla user
    @ManyToOne(
        () => User, //con que entidad se va relacionar
        (user) => user.product, // como se va relacinar con la tabla usuario
        {eager: true} //para que cargue automaticamente la relacion es decir que la muestre en la repsonse del postamn
    )
    user: User;
}
