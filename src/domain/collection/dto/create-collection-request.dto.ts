import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class CreateCollectionRequestDto {
    @ApiProperty({
        example: "Persistência de Dados com Prisma ORM e PostgreSQL",
        description: "Nome da coleção.",
    })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    @IsNotEmpty({ message: "O nome é obrigatório." })
    name: string;

    @ApiProperty({
        example:
            "Orientações de estudo para persistência de dados em aplicações Node.js utilizando Prisma ORM e PostgreSQL.",
        description: "Descrição da coleção.",
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    @IsOptional()
    description?: string | null;
}
