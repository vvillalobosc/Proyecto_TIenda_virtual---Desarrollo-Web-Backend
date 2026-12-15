import {
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Body,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';
import { AuthUserResponseDto } from '../auth/dto';
import { ValidRoles } from '../auth/interfaces';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('Usuarios')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar el perfil propio' })
  @ApiResponse({ status: 200, description: 'Datos del usuario autenticado', type: AuthUserResponseDto })
  getProfile(@GetUser() user: User) {
    return user;
  }

  @Patch('me')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Actualizar nombre y correo del perfil propio' })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({ status: 200, description: 'Perfil actualizado', type: AuthUserResponseDto })
  @ApiResponse({ status: 409, description: 'El correo ya está registrado' })
  updateProfile(@GetUser() user: User, @Body() dto: UpdateProfileDto) {
    return this.usersService.updateProfile(user, dto);
  }

  @Get()
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Listar usuarios (administrador)' })
  @ApiResponse({ status: 200, description: 'Usuarios ordenados por nombre', type: AuthUserResponseDto, isArray: true })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  findAll() {
    return this.usersService.findAll();
  }

  @Patch(':id')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Actualizar datos, roles o estado de un usuario (administrador)' })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID del usuario' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ status: 200, description: 'Usuario actualizado', type: AuthUserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiResponse({ status: 409, description: 'Correo duplicado o intento de desactivar la cuenta propia' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  updateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserDto,
    @GetUser() currentUser: User,
  ) {
    return this.usersService.updateUser(id, dto, currentUser);
  }

  @Delete(':id')
  @Auth(ValidRoles.admin)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Desactivar cuenta (administrador)',
    description: 'Desactivación lógica. No se permite que el administrador se desactive a sí mismo.',
  })
  @ApiParam({ name: 'id', format: 'uuid', description: 'ID del usuario' })
  @ApiResponse({ status: 200, description: 'Cuenta desactivada', type: AuthUserResponseDto })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiResponse({ status: 409, description: 'No se permite desactivar la cuenta propia' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  deactivateUser(
    @Param('id', ParseUUIDPipe) id: string,
    @GetUser() currentUser: User,
  ) {
    return this.usersService.deactivate(id, currentUser);
  }
}
