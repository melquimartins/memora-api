import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsUUID, Length } from "class-validator";

export class CreateAnswerRequestDto {
    @ApiProperty({
        example: null,
        description: "Texto da resposta",
        required: false,
    })
    @Length(1, 1000, { message: "O texto da resposta deve ter entre 1 e 1000 caracteres." })
    @IsNotEmpty({ message: "A resposta não pode estar vazia." })
    @IsOptional()
    text?: string;

    @ApiProperty({
        example: ["a1b2c3d4-e5f6-7890-1234-567890abcdef"],
        description: "UUIDs das alternativas",
        required: false,
    })
    @IsUUID("4", { each: true, message: "Cada item de alternativeUuids deve ser um UUID válido." })
    @IsArray({ message: "O campo alternativeUuids deve ser um array." })
    @IsOptional()
    alternativeUuids?: string[];

    @ApiProperty({
        example: null,
        description: "Indica se a resposta está correta",
        required: false,
    })
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    @IsOptional()
    isCorrect?: boolean;
}
