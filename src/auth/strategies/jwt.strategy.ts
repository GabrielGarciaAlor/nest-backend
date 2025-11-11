import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { User } from "../entities/user.entity";
import { JwtPayload } from "../interfaces/jwt-payload.interface";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { ConfigService } from '@nestjs/config';
import { Injectable, UnauthorizedException } from "@nestjs/common";

//Las estrategias son providers se debe enlazar en el authModule
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

    constructor(
        @InjectRepository(User) private readonly userRepository: Repository<User>,
        configService: ConfigService
    ){

        super({
            secretOrKey: configService.get('JWT_SECRET') as string,
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),//donde quiero mandar ese token se manda en autenticacion como un berer token
        });
    }

    //nos permite validar nuestro payload jwt
    async validate(payload: JwtPayload): Promise<User> {

        const { id } = payload;

        const user = await this.userRepository.findOneBy({id});//si el usuario existe significa que el token es valido

        if(!user) throw new UnauthorizedException("Token no valido");

        if(!user.isActive) throw new UnauthorizedException("Usuario inactivo, habla con TI");

        //Si todo sale bien mandamos el usuario, lo que mandemos aqui se añadira a la request que enviemos a todo lugar
        return user;
    }

} 