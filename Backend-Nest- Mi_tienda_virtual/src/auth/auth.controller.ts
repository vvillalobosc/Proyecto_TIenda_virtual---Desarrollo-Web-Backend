import { Controller, Get, Post, Body, UseGuards, Req, Headers } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { IncomingHttpHeaders } from 'http';
import type { Request as ExpressRequest } from 'express';

import { AuthService } from './auth.service';
import { RawHeaders, GetUser, Auth } from './decorators';
import { RoleProtected } from './decorators/role-protected.decorator';

import {
  CreateUserDto,
  ForgotPasswordDto,
  LoginUserDto,
  AuthResponseDto,
  MessageResponseDto,
  ResetPasswordDto,
} from './dto';
import { User } from './entities/user.entity';
import { UserRoleGuard } from './guards/user-role.guard';
import { ValidRoles } from './interfaces';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}



  @Post('register')
  @ApiOperation({ summary: 'Registrar una cuenta de cliente' })
  @ApiBody({ type: CreateUserDto })
  @ApiResponse({ status: 201, description: 'Cuenta creada y token emitido', type: AuthResponseDto })
  @ApiResponse({ status: 400, description: 'Datos inválidos o correo ya registrado' })
  createUser(@Body() createUserDto: CreateUserDto ) {
    return this.authService.create( createUserDto );
  }

  @Post('login')
  @ApiOperation({
    summary: 'Iniciar sesión',
    description:
      'Verifica el token Turnstile y las credenciales. Tres contraseñas incorrectas bloquean temporalmente la cuenta durante 15 minutos.',
  })
  @ApiBody({ type: LoginUserDto })
  @ApiResponse({ status: 201, description: 'Autenticación correcta; devuelve usuario y JWT', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas o Turnstile rechazado' })
  @ApiResponse({ status: 429, description: 'Cuenta bloqueada por intentos fallidos' })
  loginUser(
    @Body() loginUserDto: LoginUserDto,
    @Req() request: ExpressRequest,
  ) {
    return this.authService.login(loginUserDto, {
      ipAddress: request.ip || null,
      userAgent: request.get('user-agent'),
    });
  }

  @Post('logout')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Cerrar sesión y registrar el evento de salida' })
  @ApiResponse({ status: 201, description: 'Sesión cerrada y salida registrada', type: MessageResponseDto })
  @ApiResponse({ status: 401, description: 'JWT ausente o inválido' })
  logoutUser(
    @GetUser() user: User,
    @Req() request: ExpressRequest,
  ) {
    return this.authService.logout(user, {
      ipAddress: request.ip || null,
      userAgent: request.get('user-agent'),
    });
  }

  @Post('forgot-password')
  @ApiOperation({
    summary: 'Solicitar recuperación de contraseña',
    description:
      'Requiere un token Turnstile. Devuelve un mensaje genérico y envía un enlace de un solo uso si la cuenta existe.',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({ status: 201, description: 'Solicitud procesada', type: MessageResponseDto })
  @ApiResponse({ status: 400, description: 'Correo o token inválido' })
  @ApiResponse({ status: 503, description: 'Turnstile o servicio de correo no disponible' })
  requestPasswordReset(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return this.authService.requestPasswordReset(forgotPasswordDto);
  }

  @Post('reset-password')
  @ApiOperation({ summary: 'Cambiar contraseña con el token recibido por correo' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({ status: 201, description: 'Contraseña actualizada', type: MessageResponseDto })
  @ApiResponse({ status: 400, description: 'Token vencido, inválido o datos incorrectos' })
  resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    return this.authService.resetPassword(resetPasswordDto);
  }

  @Get('check-status')
  @Auth()
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Consultar la sesión y renovar el JWT' })
  @ApiResponse({ status: 200, description: 'Sesión válida; devuelve usuario y JWT renovado', type: AuthResponseDto })
  @ApiResponse({ status: 401, description: 'JWT ausente o inválido' })
  checkAuthStatus(
    @GetUser() user: User
  ) {
    return this.authService.checkAuthStatus( user );
  }


  @Get('private')
  @UseGuards( AuthGuard() )
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Endpoint privado de diagnóstico de autenticación' })
  @ApiResponse({ status: 200, description: 'Datos de diagnóstico de la solicitud autenticada' })
  testingPrivateRoute(
    @Req() request: Express.Request,
    @GetUser() user: User,
    @GetUser('email') userEmail: string,
    
    @RawHeaders() rawHeaders: string[],
    @Headers() headers: IncomingHttpHeaders,
  ) {


    return {
      ok: true,
      message: 'Hola Mundo Private',
      user,
      userEmail,
      rawHeaders,
      headers
    }
  }


  // @SetMetadata('roles', ['admin','super-user'])

  @Get('private2')
  @RoleProtected( ValidRoles.superUser, ValidRoles.admin )
  @UseGuards( AuthGuard(), UserRoleGuard )
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Endpoint privado para administradores y superusuarios' })
  @ApiResponse({ status: 200, description: 'Usuario autenticado' })
  @ApiResponse({ status: 403, description: 'Rol insuficiente' })
  privateRoute2(
    @GetUser() user: User
  ) {

    return {
      ok: true,
      user
    }
  }


  @Get('private3')
  @Auth( ValidRoles.admin )
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Endpoint privado para administradores' })
  @ApiResponse({ status: 200, description: 'Usuario administrador autenticado' })
  @ApiResponse({ status: 403, description: 'Se requiere rol administrador' })
  privateRoute3(
    @GetUser() user: User
  ) {

    return {
      ok: true,
      user
    }
  }



}
