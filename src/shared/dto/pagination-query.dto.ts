import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, Max, Min } from "class-validator";

export interface PaginationParams {
    page: number;
    pageSize: number;
    skip: number;
}

export interface PaginationMeta {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
}

export class PaginationQueryDto {
    @ApiPropertyOptional({
        description: "Número da página (iniciando em 1)",
        default: 1,
        minimum: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "A página deve ser um número inteiro" })
    @Min(1, { message: "A página mínima é 1" })
    page: number = 1;

    @ApiPropertyOptional({
        description: "Quantidade de itens por página",
        default: 10,
        minimum: 1,
        maximum: 100,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: "O tamanho da página deve ser um número inteiro" })
    @Min(1, { message: "O limite mínimo é 1" })
    @Max(100, { message: "O limite máximo é 100" })
    pageSize: number = 10;

    get skip(): number {
        return ((this.page ?? 1) - 1) * (this.pageSize ?? 10);
    }
}
