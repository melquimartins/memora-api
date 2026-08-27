import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class CreateWorkspaceRequestDto {
    @ApiProperty({
        example: "Back-End TypeScript e NestJS",
        description: "Nome da área de trabalho.",
    })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    @IsNotEmpty({ message: "O nome é obrigatório." })
    name: string;

    @ApiProperty({
        example: "Espaço para o estudo de desenvolvimento de projetos em TypeScript e NestJS.",
        description: "Descrição da área de trabalho.",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    @IsOptional()
    description?: string | null;
}
