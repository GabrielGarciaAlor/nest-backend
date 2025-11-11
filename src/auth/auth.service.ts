import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { CreateUserDto } from './dtos/create-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

//importacion para encriptar la contraseña se debe instalar yarn add bcrypt
import * as bcrypt from 'bcrypt';
import { LoginUserDto } from './dtos';
import { JwtPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    //para poder crar el jwt
    private readonly jwtService: JwtService
  ) {}

  async create(createUserDto: CreateUserDto) {

    const { password, ...userData } = createUserDto;

    try {
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync(password,10)
      });

      await this.userRepository.save(user);

      const {password: pass, ...userInfo} = user;

      return {
      ...userInfo, 
      token: this.getJwtToken({ id: user.id})
    };

    } catch (error) {
      this.handleDbErrors(error);
    }
  }


  async login(loginUserDto: LoginUserDto) {

    const {password, email} = loginUserDto;

    // const user = await this.userRepository.findOneBy({email});
    const user = await this.userRepository.findOne({
      where: {email},
      select: { email: true, password: true, id: true }
    });

    if(!user) {
      throw new UnauthorizedException("El usuario no existe (email)");
    }

    if(!bcrypt.compareSync(password, user.password)) {
      throw new UnauthorizedException("Credenciales no validas (password)");
    }

    return {
      ...user, 
      token: this.getJwtToken({ id: user.id })
    };
  }


  private getJwtToken(payload: JwtPayload) {
    const token = this.jwtService.sign(payload);

    return token;
  }

  private handleDbErrors( error: any): never {
    if(error.code === '23505') {
      throw new BadRequestException(error.detail  );
    }

    throw new InternalServerErrorException("Fallo el servidor comuniquese con TI");
  }

  async checkAuthStatus(user: User) {
    return {
      ...user, 
      token: this.getJwtToken({ id: user.id })
    };
  }
}
