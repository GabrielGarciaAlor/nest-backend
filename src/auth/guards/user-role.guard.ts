import { BadRequestException, CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { User } from '../entities/user.entity';
import { META_ROLES } from '../decorators/role-protected.decorator';

@Injectable()
export class UserRoleGuard implements CanActivate {

  constructor(
    private readonly   reflector: Reflector
  ) {}

  //guard para verificar los roles que vengan
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {

    const validRoles: string[] = this.reflector.getAllAndOverride(META_ROLES, [
        context.getHandler(),
        context.getClass(),
    ]);//obtien los datos de la metadata puesta en el controller

    if(!validRoles) return true;
    if(validRoles.length === 0) return true;

    console.log({validRoles})

    const req = context.switchToHttp().getRequest();
    const user = req.user as User;

    if(!user) {
      throw new BadRequestException("No se encontro al usuario");
    }

    for(const role of user.roles) {
      if(validRoles.includes(role)) {
        return true;
      }
    }

    throw new ForbiddenException(`El usuario ${user.fullName} no tiene el rol adecuado para lo que desea hacer, roles validos [${validRoles}]`);
  }
}
