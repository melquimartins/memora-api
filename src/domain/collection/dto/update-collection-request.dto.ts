import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class UpdateCollectionRequestDto {
    @ApiProperty({
        example: "Minha coleção",
        description: "Nome da coleção.",
        required: false,
    })
    @IsOptional()
    @IsNotEmpty({ message: "O nome não pode estar vazio." })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    name?: string;

    @ApiProperty({
        example: "Descrição da coleção.",
        description: "Descrição da coleção.",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @IsOptional()
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    description?: string | null;
}
