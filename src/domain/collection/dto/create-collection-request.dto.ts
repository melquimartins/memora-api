import { IsNotEmpty, IsOptional, Length, MaxLength } from "class-validator";

export class CreateCollectionRequestDto {
    @IsNotEmpty({ message: "O nome é obrigatório." })
    @Length(4, 64, { message: "O nome deve ter entre 4 e 64 caracteres." })
    name: string;

    @IsOptional()
    @MaxLength(120, { message: "A descrição deve ter no máximo 120 caracteres." })
    description?: string | null;
}
