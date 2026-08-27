import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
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
