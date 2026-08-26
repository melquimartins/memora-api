import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { IsPassword } from "@/shared/validators/is-password.validator";

export class UpdatePasswordRequestDto {
    @ApiProperty({
        example: "SenhaAtual@123",
        description: "Senha atual do usuário para validação",
    })
    @IsPassword()
    @IsNotEmpty({ message: "A senha atual é obrigatória." })
    readonly currentPassword: string;

    @ApiProperty({ example: "NovaSenhaForte@123", description: "Nova senha de acesso do usuário" })
    @IsPassword()
    @IsNotEmpty({ message: "A nova senha é obrigatória." })
    readonly newPassword: string;
}
