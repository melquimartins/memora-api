import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsUUID, Length } from "class-validator";

export class CreateAnswerRequestDto {
    @Length(1, 1000, { message: "O texto da resposta deve ter entre 1 e 1000 caracteres." })
    @IsNotEmpty({ message: "A resposta não pode estar vazia." })
    @IsOptional()
    text?: string;

    @IsUUID("4", { each: true, message: "Cada item de alternativeUuids deve ser um UUID válido." })
    @IsArray({ message: "O campo alternativeUuids deve ser um array." })
    @IsOptional()
    alternativeUuids?: string[];

    @IsBoolean({ message: "O campo isCorrect deve ser um booleano." })
    @IsOptional()
    isCorrect?: boolean;
}
