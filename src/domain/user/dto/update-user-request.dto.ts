import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

import { ToTitleCase } from "@/shared/decorators/to-title-case.decorator";
import { IsName } from "@/shared/validators/is-name.validator";

export class UpdateUserRequestDto {
    @ApiProperty({
        example: "Novo Nome de Exemplo",
        description: "Novo nome completo do usuário",
    })
    @ToTitleCase()
    @IsName()
    @IsNotEmpty({ message: "O nome é obrigatório." })
    readonly name: string;

    @ApiProperty({ example: "SenhaSegura@123", description: "Senha atual do usuário para confirmação" })
    @IsNotEmpty({ message: "A senha é obrigatória." })
    readonly password: string;
}
