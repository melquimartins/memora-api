import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { IsPassword } from "@/shared/validators/is-password.validator";

export class ResetPasswordRequestDto {
    @ApiProperty({
        example: "NovaSenhaSegura@123",
        description: "Nova senha de acesso",
    })
    @IsPassword()
    @IsNotEmpty({ message: "A senha é obrigatória." })
    readonly password: string;
}
