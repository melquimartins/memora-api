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
import { QuestionService } from "./question.service";
import { QuestionMapper } from "./question.mapper";
import { JwtAuthGuard } from "@/security/jwt-auth.guard";
import { CurrentUser } from "@/shared/decorators/current-user.decorator";
import { PaginationQueryDto, PaginationMeta } from "@/shared/dto/pagination-query.dto";
import { ResponseEnvelopeDto } from "@/shared/dto/response-envelope.dto";
import { CreateQuestionRequestDto } from "./dto/create-question-request.dto";
import { QuestionResponseDto } from "./dto/question-response.dto";
import { UpdateQuestionRequestDto } from "./dto/update-question-request.dto";

@Controller("workspaces/:workspaceUuid/collections/:collectionUuid/questions")
export class QuestionController {
    constructor(
        private readonly service: QuestionService,
        private readonly mapper: QuestionMapper,
    ) {}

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
