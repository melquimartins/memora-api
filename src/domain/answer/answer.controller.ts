import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from "@nestjs/common";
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
import { AnswerMapper } from "./answer.mapper";
import { AnswerService } from "./answer.service";
import { AnswerResponseDto } from "./dto/answer-response.dto";
import { CreateAnswerRequestDto } from "./dto/create-answer-request.dto";

@ApiTags("Resposta")
@Controller("workspaces/:workspaceUuid/collections/:collectionUuid/questions/:questionUuid/answers")
export class AnswerController {
    constructor(
        private readonly service: AnswerService,
        private readonly mapper: AnswerMapper,
    ) {}

    @ApiOperation({
        summary: "Cria uma nova resposta.",
        description: "Endpoint para criar uma resposta vinculada a uma questão.",
    })
    @ApiCreatedResponse({
        description: "Resposta criada com sucesso.",
        type: ResponseEnvelopeDto<AnswerResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Questão não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    async createAnswer(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
        @Body() request: CreateAnswerRequestDto,
    ): Promise<ResponseEnvelopeDto<AnswerResponseDto>> {
        const answer = await this.service.createAnswer(userId, workspaceUuid, collectionUuid, questionUuid, request);
        const response = this.mapper.toResponse(answer);

        return new ResponseEnvelopeDto("Resposta criada com sucesso.", response);
    }

    @ApiOperation({
        summary: "Retorna todas as respostas da questão.",
        description: "Endpoint para listar respostas paginadas de uma questão.",
    })
    @ApiOkResponse({
        description: "Respostas obtidas com sucesso.",
        type: ResponseEnvelopeDto<{ data: AnswerResponseDto[]; meta: PaginationMeta }>,
    })
    @ApiNotFoundResponse({
        description: "Nenhuma resposta encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get()
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getAllAnswers(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
        @Query() pagination: PaginationQueryDto,
    ): Promise<ResponseEnvelopeDto<{ data: AnswerResponseDto[]; meta: PaginationMeta }>> {
        const { data, meta } = await this.service.getAllAnswers(
            userId,
            workspaceUuid,
            collectionUuid,
            questionUuid,
            pagination,
        );
        const answers = this.mapper.toResponseList(data);

        return new ResponseEnvelopeDto("Respostas obtidas com sucesso.", { data: answers, meta });
    }

    @ApiOperation({
        summary: "Retorna uma resposta pelo UUID.",
        description: "Endpoint para obter detalhes de uma resposta específica.",
    })
    @ApiOkResponse({
        description: "Resposta obtida com sucesso.",
        type: ResponseEnvelopeDto<AnswerResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Resposta não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get(":answerUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getAnswer(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
        @Param("answerUuid") answerUuid: string,
    ): Promise<ResponseEnvelopeDto<AnswerResponseDto>> {
        const answer = await this.service.getAnswer(userId, workspaceUuid, collectionUuid, questionUuid, answerUuid);
        const response = this.mapper.toResponse(answer);

        return new ResponseEnvelopeDto("Resposta obtida com sucesso.", response);
    }

    @ApiOperation({
        summary: "Deleta uma resposta pelo UUID.",
        description: "Endpoint para remover uma resposta.",
    })
    @ApiOkResponse({
        description: "Resposta deletada com sucesso.",
        type: ResponseEnvelopeDto<void>,
    })
    @ApiNotFoundResponse({
        description: "Resposta não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Delete(":answerUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteAnswer(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
        @Param("answerUuid") answerUuid: string,
    ): Promise<ResponseEnvelopeDto<void>> {
        await this.service.deleteAnswer(userId, workspaceUuid, collectionUuid, questionUuid, answerUuid);

        return new ResponseEnvelopeDto("Resposta deletada com sucesso.");
    }
}
