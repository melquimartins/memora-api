import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
    ArrayMaxSize,
    ArrayMinSize,
    IsArray,
    IsBoolean,
    IsEnum,
    IsNotEmpty,
    IsOptional,
    Length,
    ValidateNested,
} from "class-validator";
import { QuestionType } from "generated/prisma/client";

class CreateAlternative {
    @ApiProperty({
        description: "Texto da alternativa",
        example: "Brasília é a capital do Brasil",
    })
    @IsNotEmpty({ message: "O texto da alternativa é obrigatório." })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    text: string;

    @ApiProperty({
        description: "Indica se a alternativa é correta",
        example: true,
    })
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    isCorrect: boolean;
}

export class CreateQuestionRequestDto {
    @ApiProperty({
        description: "Título da questão",
        example: "Qual é a capital do Brasil?",
    })
    @Length(3, 255, { message: "O título da questão deve ter entre 3 e 255 caracteres." })
    @IsNotEmpty({ message: "O título da questão é obrigatório." })
    title: string;

    @ApiProperty({
        description: "Tipo da questão",
        example: QuestionType.TRUE_FALSE,
        enum: QuestionType,
    })
    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    type: QuestionType;

    @ApiProperty({
        description: "Resposta esperada da questão",
        example: null,
        required: false,
    })
    @IsOptional()
    @Length(3, 255, { message: "A resposta esperada da questão deve ter entre 3 e 255 caracteres." })
    expectedAnswer?: string | null;

    @ApiProperty({
        description: "Alternativas da questão",
        example: [
            {
                text: "Brasília é a capital do Brasil",
                isCorrect: true,
            },
            {
                text: "Rio de Janeiro é a capital do Brasil",
                isCorrect: false,
            },
        ],
        required: false,
    })
    @Type(() => CreateAlternative)
    @ValidateNested({ each: true })
    @ArrayMaxSize(5, { message: "A questão não pode ter mais que 5 alternativas." })
    @ArrayMinSize(2, { message: "A questão deve ter pelo menos 2 alternativas." })
    @IsArray({ message: "As alternativas devem ser um array." })
    @IsOptional()
    alternatives?: CreateAlternative[];
}
