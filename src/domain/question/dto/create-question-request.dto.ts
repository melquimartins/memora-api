import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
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

class CreateAlternativeDto {
    @ApiProperty({
        description: "Texto da alternativa",
    })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    @IsNotEmpty({ message: "O texto da alternativa é obrigatório." })
    text: string;

    @ApiProperty({
        description: "Indica se a alternativa é correta",
    })
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    isCorrect: boolean;
}

export class CreateQuestionRequestDto {
    @ApiProperty({
        example: "O que é o Prisma ORM?",
        description: "Título da questão",
    })
    @Length(3, 255, { message: "O título da questão deve ter entre 3 e 255 caracteres." })
    @IsNotEmpty({ message: "O título da questão é obrigatório." })
    title: string;

    @ApiProperty({
        example: QuestionType.TRUE_FALSE,
        description: "Tipo da questão",
        enum: QuestionType,
    })
    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    type: QuestionType;

    @ApiProperty({
        example: null,
        description: "Resposta esperada da questão",
        required: false,
    })
    @Transform(({ value }) => (value === "" ? null : value))
    @Length(3, 255, { message: "A resposta esperada da questão deve ter entre 3 e 255 caracteres." })
    @IsOptional()
    expectedAnswer?: string | null;

    @ApiProperty({
        example: [
            {
                text: "a) Uma linguagem de programação utilizada para desenvolver aplicações web.",
                isCorrect: true,
            },
            {
                text: "b) Uma ferramenta de mapeamento objeto-relacional que utiliza um schema declarativo e fortemente tipado.",
                isCorrect: false,
            },
            {
                text: "c) Um banco de dados utilizado exclusivamente pelo NestJS.",
                isCorrect: false,
            },
            {
                text: "d) Um protocolo utilizado para comunicação entre servidores.",
                isCorrect: false,
            },
        ],
        description: "Alternativas da questão",
        required: false,
    })
    @Type(() => CreateAlternativeDto)
    @ValidateNested({ each: true })
    @ArrayMaxSize(5, { message: "A questão não pode ter mais que 5 alternativas." })
    @ArrayMinSize(2, { message: "A questão deve ter pelo menos 2 alternativas." })
    @IsArray({ message: "As alternativas devem ser um array." })
    @IsOptional()
    alternatives?: CreateAlternativeDto[];
}
