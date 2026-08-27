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
    @IsOptional()
    @IsUUID(4, { message: "O UUID da alternativa é inválido." })
    uuid?: string;

    @IsOptional()
    @IsNotEmpty({ message: "O texto da alternativa não pode estar vazio." })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    text?: string;

    @IsOptional()
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    isCorrect?: boolean;
}

export class UpdateQuestionRequestDto {
    @IsOptional()
    @IsNotEmpty({ message: "O título não pode estar vazio." })
    @Length(3, 255, { message: "O título deve ter entre 3 e 255 caracteres." })
    title?: string;

    @IsOptional()
    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    type?: QuestionType;

    @IsOptional()
    @Length(3, 255, { message: "A resposta esperada da questão deve ter entre 3 e 255 caracteres." })
    expectedAnswer?: string;

    @IsOptional()
    @Type(() => UpdateAlternativeDto)
    @ValidateNested({ each: true })
    @ArrayMaxSize(5, { message: "A questão não pode ter mais que 5 alternativas." })
    @IsArray({ message: "As alternativas devem ser um array." })
    alternatives?: UpdateAlternativeDto[];
}
