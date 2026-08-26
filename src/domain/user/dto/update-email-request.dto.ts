import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty } from "class-validator";

import { IsPassword } from "@/shared/validators/is-password.validator";

export class UpdateEmailRequestDto {
    @ApiProperty({
        example: "novo.email@exemplo.com",
        description: "Novo endereço de e-mail do usuário",
    })
    @IsEmail({}, { message: "O e-mail fornecido é inválido." })
    @IsNotEmpty({ message: "O e-mail é obrigatório." })
    readonly newEmail: string;

    @ApiProperty({ example: "SenhaSegura@123", description: "Senha atual do usuário para confirmação" })
    @IsPassword()
    @IsNotEmpty({ message: "A senha é obrigatória." })
    readonly password: string;
}
