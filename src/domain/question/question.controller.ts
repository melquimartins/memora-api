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
import { CreateQuestionRequestDto } from "./dto/create-question-request.dto";
import { QuestionResponseDto } from "./dto/question-response.dto";
import { UpdateQuestionRequestDto } from "./dto/update-question-request.dto";
import { QuestionMapper } from "./question.mapper";
import { QuestionService } from "./question.service";

@ApiTags("Questão")
@Controller("workspaces/:workspaceUuid/collections/:collectionUuid/questions")
export class QuestionController {
    constructor(
        private readonly service: QuestionService,
        private readonly mapper: QuestionMapper,
    ) {}

    @ApiOperation({
        summary: "Cria uma nova questão.",
        description: "Endpoint para criar uma nova questão vinculada a uma coleção.",
    })
    @ApiCreatedResponse({
        description: "Questão criada com sucesso.",
        type: ResponseEnvelopeDto<QuestionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Coleção não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    async createQuestion(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Body() request: CreateQuestionRequestDto,
    ): Promise<ResponseEnvelopeDto<QuestionResponseDto>> {
        const question = await this.service.createQuestion(userId, workspaceUuid, collectionUuid, request);
        const response = this.mapper.toResponse(question);

        return new ResponseEnvelopeDto("Questão criada com sucesso.", response);
    }

    @ApiOperation({
        summary: "Retorna todas as questões da coleção.",
        description: "Endpoint para listar questões paginadas de uma coleção.",
    })
    @ApiOkResponse({
        description: "Questões obtidas com sucesso.",
        type: ResponseEnvelopeDto<{ data: QuestionResponseDto[]; meta: PaginationMeta }>,
    })
    @ApiNotFoundResponse({
        description: "Nenhuma questão encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get()
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getAllQuestions(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Query() pagination: PaginationQueryDto,
    ): Promise<ResponseEnvelopeDto<{ data: QuestionResponseDto[]; meta: PaginationMeta }>> {
        const { data, meta } = await this.service.getAllQuestions(userId, workspaceUuid, collectionUuid, pagination);
        const questions = this.mapper.toResponseList(data);

        return new ResponseEnvelopeDto("Questões obtidas com sucesso.", { data: questions, meta });
    }

    @ApiOperation({
        summary: "Retorna uma questão pelo UUID.",
        description: "Endpoint para obter detalhes de uma questão específica.",
    })
    @ApiOkResponse({
        description: "Questão obtida com sucesso.",
        type: ResponseEnvelopeDto<QuestionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Questão não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Get(":questionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getQuestion(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
    ): Promise<ResponseEnvelopeDto<QuestionResponseDto>> {
        const question = await this.service.getQuestion(userId, workspaceUuid, collectionUuid, questionUuid);
        const response = this.mapper.toResponse(question);

        return new ResponseEnvelopeDto("Questão obtida com sucesso.", response);
    }

    @ApiOperation({
        summary: "Atualiza uma questão pelo UUID.",
        description: "Endpoint para atualizar os dados de uma questão.",
    })
    @ApiOkResponse({
        description: "Questão atualizada com sucesso.",
        type: ResponseEnvelopeDto<QuestionResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Questão não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Patch(":questionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async updateQuestion(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
        @Body() request: UpdateQuestionRequestDto,
    ): Promise<ResponseEnvelopeDto<QuestionResponseDto>> {
        const question = await this.service.updateQuestion(
            userId,
            workspaceUuid,
            collectionUuid,
            questionUuid,
            request,
        );
        const response = this.mapper.toResponse(question);

        return new ResponseEnvelopeDto("Questão atualizada com sucesso.", response);
    }

    @ApiOperation({
        summary: "Deleta uma questão pelo UUID.",
        description: "Endpoint para remover uma questão.",
    })
    @ApiOkResponse({
        description: "Questão deletada com sucesso.",
        type: ResponseEnvelopeDto<void>,
    })
    @ApiNotFoundResponse({
        description: "Questão não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
    @Delete(":questionUuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteQuestion(
        @CurrentUser("id") userId: number,
        @Param("workspaceUuid") workspaceUuid: string,
        @Param("collectionUuid") collectionUuid: string,
        @Param("questionUuid") questionUuid: string,
    ): Promise<ResponseEnvelopeDto<void>> {
        await this.service.deleteQuestion(userId, workspaceUuid, collectionUuid, questionUuid);

        return new ResponseEnvelopeDto("Questão deletada com sucesso.");
    }
}
