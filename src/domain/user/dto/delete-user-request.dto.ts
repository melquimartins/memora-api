import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";

export class DeleteUserRequestDto {
    @ApiProperty({
        example: "SenhaSegura@123",
        description: "Senha atual do usuário para confirmação de exclusão",
    })
    @IsNotEmpty({ message: "A senha é obrigatória." })
    readonly password: string;
}
