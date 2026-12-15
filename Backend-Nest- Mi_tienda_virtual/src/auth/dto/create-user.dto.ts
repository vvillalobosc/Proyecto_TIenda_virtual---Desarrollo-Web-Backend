import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';


export class CreateUserDto {

    @ApiProperty({ example: 'cliente@correo.com', description: 'Correo de la cuenta' })
    @IsString()
    @IsEmail()
    email: string;

    @ApiProperty({
        example: 'ClaveSegura1',
        minLength: 6,
        maxLength: 50,
        description: 'Debe incluir mayúscula, minúscula y número o símbolo',
        format: 'password',
    })
    @IsString()
    @MinLength(6)
    @MaxLength(50)
    @Matches(
        /(?:(?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'The password must have a Uppercase, lowercase letter and a number'
    })
    password: string;

    @ApiProperty({ example: 'Ana Pérez', minLength: 1 })
    @IsString()
    @MinLength(1)
    fullName: string;

}