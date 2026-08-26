import { ApiProperty } from "@nestjs/swagger";

export class UserResponseDto {
    @ApiProperty({ example: 1, description: "Identificador único do usuário" })
    readonly id: number;

    @ApiProperty({ example: "Usuário Exemplo", description: "Nome completo do usuário" })
    readonly name: string;

    @ApiProperty({ example: "usuario@exemplo.com", description: "Endereço de e-mail do usuário" })
    readonly email: string;

    @ApiProperty({ example: "2026-01-01T00:00:00.000Z", description: "Data e hora de criação do registro" })
    readonly createdAt: Date;

    @ApiProperty({ example: "2026-01-01T00:00:00.000Z", description: "Data e hora da última atualização do registro" })
    readonly updatedAt: Date;
}
