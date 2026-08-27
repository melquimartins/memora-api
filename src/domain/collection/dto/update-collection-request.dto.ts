import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class UpdateCollectionRequestDto {
    @ApiProperty({
        example: "Lógica e Pensamento Computacional",
        description: "Nome da coleção.",
        required: false,
    })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    @IsNotEmpty({ message: "O nome não pode estar vazio." })
    @IsOptional()
    name?: string;

    @ApiProperty({
        example:
            "A Lógica e o Pensamento Computacional são os pilares fundamentais da programação e da resolução de problemas na área de tecnologia.",
        description: "Descrição da coleção.",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    @IsOptional()
    description?: string | null;
}
