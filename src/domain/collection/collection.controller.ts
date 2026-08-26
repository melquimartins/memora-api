import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import {
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/security/jwt-auth.guard";
import { CurrentUser } from "@/shared/decorators/current-user.decorator";
import { PaginationMeta, PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { ResponseEnvelopeDto } from "@/shared/dto/response-envelope.dto";
import { CollectionMapper } from "./collection.mapper";
import { CollectionService } from "./collection.service";
import { CollectionResponseDto } from "./dto/collection-response.dto";
import { CreateCollectionRequestDto } from "./dto/create-collection-request.dto";
import { UpdateCollectionRequestDto } from "./dto/update-collection-request.dto";

@ApiTags("Coleção")
@Controller("workspaces/:workspaceUuid/collections")
export class CollectionController {
    constructor(
        private readonly service: CollectionService,
        private readonly mapper: CollectionMapper,
    ) {}

    @ApiOperation({
        summary: "Cria uma nova coleção.",
        description: "Endpoint para criar uma nova coleção.",
    })
    @ApiCreatedResponse({
        description: "Coleção criada com sucesso.",
        type: ResponseEnvelopeDto<CollectionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Área de trabalho não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    async createCollection(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Body() request: CreateCollectionRequestDto,
    ): Promise<ResponseEnvelopeDto<CollectionResponseDto>> {
        const collection = await this.service.createCollection(userId, workspaceUuid, request);
        const response = this.mapper.toResponse(collection);

        return new ResponseEnvelopeDto("Coleção criada com sucesso.", response);
    }

    @ApiOperation({
        summary: "Retorna todas as coleções da área de trabalho.",
        description: "Endpoint para retornar todas as coleções da área de trabalho.",
    })
    @ApiOkResponse({
        description: "Coleções retornadas com sucesso.",
        type: ResponseEnvelopeDto<{ data: CollectionResponseDto[]; meta: PaginationMeta }>,
    })
    @ApiNotFoundResponse({
        description: "Nenhuma coleção encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get()
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getAllCollections(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Query() pagination: PaginationQueryDto,
    ): Promise<ResponseEnvelopeDto<{ data: CollectionResponseDto[]; meta: PaginationMeta }>> {
        const { data, meta } = await this.service.getAllCollections(userId, workspaceUuid, pagination);
        const collections = this.mapper.toResponseList(data);

        return new ResponseEnvelopeDto("Coleções obtidas com sucesso.", {
            data: collections,
            meta,
        });
    }

    @ApiOperation({
        summary: "Retorna uma coleção pelo UUID.",
        description: "Endpoint para retornar uma coleção pelo UUID.",
    })
    @ApiOkResponse({
        description: "Coleção retornada com sucesso.",
        type: ResponseEnvelopeDto<CollectionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Coleção não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get(":collectionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getCollection(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
    ): Promise<ResponseEnvelopeDto<CollectionResponseDto>> {
        const collection = await this.service.getCollection(userId, workspaceUuid, collectionUuid);
        const response = this.mapper.toResponse(collection);

        return new ResponseEnvelopeDto("Coleção obtida com sucesso.", response);
    }

    @ApiOperation({
        summary: "Atualiza uma coleção pelo UUID.",
        description: "Endpoint para atualizar uma coleção pelo UUID.",
    })
    @ApiOkResponse({
        description: "Coleção atualizada com sucesso.",
        type: ResponseEnvelopeDto<CollectionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Coleção não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Patch(":collectionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async updateCollection(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Body() request: UpdateCollectionRequestDto,
    ): Promise<ResponseEnvelopeDto<CollectionResponseDto>> {
        const collection = await this.service.updateCollection(userId, workspaceUuid, collectionUuid, request);
        const response = this.mapper.toResponse(collection);

        return new ResponseEnvelopeDto("Coleção atualizada com sucesso.", response);
    }

    @ApiOperation({
        summary: "Deleta uma coleção pelo UUID.",
        description: "Endpoint para deletar uma coleção pelo UUID.",
    })
    @ApiOkResponse({
        description: "Coleção deletada com sucesso.",
        type: ResponseEnvelopeDto<void>,
    })
    @ApiNotFoundResponse({
        description: "Coleção não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Delete(":collectionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteCollection(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
    ): Promise<ResponseEnvelopeDto<void>> {
        await this.service.deleteCollection(userId, workspaceUuid, collectionUuid);

        return new ResponseEnvelopeDto("Coleção excluída com sucesso.");
    }
}
