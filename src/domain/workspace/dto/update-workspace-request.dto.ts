import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class UpdateWorkspaceRequestDto {
    @ApiProperty({
        example: "Fundamentos de Programação",
        description: "Nome da área de trabalho.",
        required: false,
    })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    @IsNotEmpty({ message: "O nome não pode estar vazio." })
    @IsOptional()
    name?: string;

    @ApiProperty({
        example: "Espaço para o estudo dos fundamentos de programação.",
        description: "Descrição da área de trabalho.",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    @IsOptional()
    description?: string | null;
}
