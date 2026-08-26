import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty } from "class-validator";

export class SignInRequestDto {
    @ApiProperty({
        example: "usuario@exemplo.com",
        description: "Endereço de e-mail do usuário",
    })
    @IsEmail({}, { message: "O e-mail fornecido é inválido." })
    @IsNotEmpty({ message: "O e-mail é obrigatório." })
    readonly email: string;

    @ApiProperty({
        example: "SenhaSegura@123",
        description: "Senha de acesso do usuário",
    })
    @IsNotEmpty({ message: "A senha é obrigatória." })
    readonly password: string;
}
