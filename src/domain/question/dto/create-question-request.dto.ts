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

class Alternative {
    @IsNotEmpty({ message: "O texto da alternativa é obrigatório." })
    @Length(1, 1000, { message: "O texto da alternativa deve ter entre 1 e 1000 caracteres." })
    text: string;

    @IsOptional()
    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    isCorrect?: boolean;
}

export class CreateQuestionRequestDto {
    @Length(3, 255, { message: "O título da questão deve ter entre 3 e 255 caracteres." })
    @IsNotEmpty({ message: "O título da questão é obrigatório." })
    title: string;

    @IsEnum(QuestionType, { message: "O tipo da questão é inválido." })
    type: QuestionType;

    @IsOptional()
    @Length(3, 255, { message: "A resposta esperada da questão deve ter entre 3 e 255 caracteres." })
    expectedAnswer?: string;

    @Type(() => Alternative)
    @ValidateNested({ each: true })
    @ArrayMaxSize(4, { message: "A questão deve ter menos que 5 alternativas." })
    @ArrayMinSize(2, { message: "A questão deve ter mais que uma alternativa." })
    @IsArray({ message: "As alternativas devem ser um array." })
    @IsOptional()
    alternatives?: Alternative[];
}
