import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class UpdateWorkspaceRequestDto {
    @ApiProperty({
        example: "Minha área de trabalho",
        description: "Nome da área de trabalho.",
        required: false,
    })
    @IsOptional()
    @IsNotEmpty({ message: "O nome não pode estar vazio." })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    name?: string;

    @ApiProperty({
        example: "Descrição da área de trabalho.",
        description: "Descrição da área de trabalho.",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @IsOptional()
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    description?: string | null;
}
