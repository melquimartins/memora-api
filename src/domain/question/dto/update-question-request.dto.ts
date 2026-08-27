import { ApiProperty } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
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

export class UpdateAlternativeDto {
    @ApiProperty({
        description: "UUID da alternativa existente (omitir para criar uma nova)",
        required: false,
    })
    @IsUUID(4, { message: "O UUID da alternativa é inválido." })
    @IsOptional()
    uuid?: string;

    @ApiProperty({
        description: "Texto da alternativa",
    })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    @IsNotEmpty({ message: "O texto da alternativa não pode estar vazio." })
    text: string;

    @ApiProperty({
        description: "Indica se a alternativa é correta",
    })
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    @IsOptional()
    isCorrect?: boolean;
}

export class UpdateQuestionRequestDto {
    @ApiProperty({
        example: "Por que os fluxogramas são importantes no desenvolvimento de soluções?",
        description: "Título da questão",
        required: false,
    })
    @Length(3, 255, { message: "O título deve ter entre 3 e 255 caracteres." })
    @IsNotEmpty({ message: "O título não pode estar vazio." })
    @IsOptional()
    title?: string;

    @ApiProperty({
        example: QuestionType.TRUE_FALSE,
        description: "Tipo da questão",
        enum: QuestionType,
        required: false,
    })
    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    @IsOptional()
    type?: QuestionType;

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
                text: "a) Porque permitem compreender e comunicar visualmente o funcionamento de um programa antes da escrita do código.",
                isCorrect: true,
            },
            {
                text: "b) Porque eliminam a necessidade de raciocínio lógico durante o desenvolvimento.",
                isCorrect: false,
            },
            {
                text: "c) Porque são utilizados exclusivamente para documentação de sistemas legados.",
                isCorrect: false,
            },
            {
                text: "d) Porque auxiliam na identificação de erros de lógica ou estrutura em um projeto.",
                isCorrect: false,
            },
        ],
        description: "Lista de alternativas para atualizar/adicionar",
        type: [UpdateAlternativeDto],
        required: false,
    })
    @Type(() => UpdateAlternativeDto)
    @ValidateNested({ each: true })
    @ArrayMaxSize(5, { message: "A questão não pode ter mais que 5 alternativas." })
    @IsArray({ message: "As alternativas devem ser um array." })
    @IsOptional()
    alternatives?: UpdateAlternativeDto[];
}
