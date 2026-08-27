import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    ArrayMaxSize,
    IsArray,
    IsBoolean,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    IsUUID,
    Length,
    ValidateNested,
} from "class-validator";
import { QuestionType } from "generated/prisma/client";

class UpdateAlternativeDto {
    @ApiProperty({
        description: "UUID da alternativa existente (se for para atualizar)",
        example: "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
        required: false,
    })
    @IsOptional()
    @IsUUID(4, { message: "O UUID da alternativa é inválido." })
    uuid?: string;

    @ApiProperty({
        description: "Texto da alternativa",
        example: "Brasília é a capital do Brasil",
        required: false,
    })
    @IsOptional()
    @IsNotEmpty({ message: "O texto da alternativa não pode estar vazio." })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    text?: string;

    @ApiProperty({
        description: "Indica se a alternativa é correta",
        example: true,
        required: false,
    })
    @IsOptional()
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    isCorrect?: boolean;
}

export class UpdateQuestionRequestDto {
     @ApiProperty({
        description: "Título da questão",
        example: "Qual é a capital do Brasil?",
        required: false,
    })
    @IsOptional()
    @IsNotEmpty({ message: "O título não pode estar vazio." })
    @Length(3, 255, { message: "O título deve ter entre 3 e 255 caracteres." })
    title?: string;

    @ApiProperty({
        description: "Tipo da questão",
        example: QuestionType.TRUE_FALSE,
        required: false,
    })
    @IsOptional()
    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    type?: QuestionType;

    @ApiProperty({
        description: "Resposta esperada da questão",
        example: "A capital do Brasil é Brasília.",
        required: false,
    })
    @IsOptional()
    @Length(3, 255, { message: "A resposta esperada da questão deve ter entre 3 e 255 caracteres." })
    expectedAnswer?: string | null;

    @ApiProperty({
        description: "Lista de alternativas para atualizar/adicionar",
        type: [UpdateAlternativeDto],
        required: false,
    })
    @IsOptional()
    @Type(() => UpdateAlternativeDto)
    @ValidateNested({ each: true })
    @ArrayMaxSize(5, { message: "A questão não pode ter mais que 5 alternativas." })
    @IsArray({ message: "As alternativas devem ser um array." })
    alternatives?: UpdateAlternativeDto[];
}
