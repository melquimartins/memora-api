import { ApiProperty } from "@nestjs/swagger";

export class WorkspaceResponseDto {
    @ApiProperty({
        example: "123e4567-e89b-12d3-a456-426614174000",
        description: "Identificador único UUID da área de trabalho.",
    })
    uuid: string;

    @ApiProperty({
        example: "Minha área de trabalho",
        description: "Nome da área de trabalho.",
    })
    name: string;

    @ApiProperty({
        example: "Descrição da área de trabalho.",
        description: "Descrição da área de trabalho.",
        nullable: true,
    })
    description: string | null;

    @ApiProperty({
        example: "2026-01-01T00:00:00.000Z",
        description: "Data e hora de criação do registro.",
    })
    createdAt: Date;

    @ApiProperty({
        example: "2026-01-01T00:00:00.000Z",
        description: "Data e hora da última atualização do registro.",
    })
    updatedAt: Date;
}
