import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { Answer, QuestionType } from "generated/prisma/client";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { QuestionRepository } from "../question/question.repository";
import { AnswerRepository } from "./answer.repository";
import { AnswerPaginationResponse } from "./answer.types";
import { CreateAnswerRequestDto } from "./dto/create-answer-request.dto";

@Injectable()
export class AnswerService {
    constructor(
        private readonly repository: AnswerRepository,
        private readonly questionRepository: QuestionRepository,
    ) {}

    async createAnswer(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
        request: CreateAnswerRequestDto,
    ): Promise<Answer> {
        const question = await this.questionRepository.findByUuid({
            uuid: questionUuid,
            collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!question) {
            throw new NotFoundException("Questão não encontrada.");
        }

        if (question.type === QuestionType.OPEN) {
            if (!request.text || request.text.trim().length === 0) {
                throw new BadRequestException("O texto da resposta é obrigatório para questões abertas.");
            }
            if (request.alternativeUuids && request.alternativeUuids.length > 0) {
                throw new BadRequestException("Questões abertas não aceitam alternativas.");
            }

            return await this.repository.create({
                text: request.text,
                isCorrect: request.isCorrect,
                questionId: question.id,
            });
        }

        if (!request.alternativeUuids || request.alternativeUuids.length === 0) {
            throw new BadRequestException("Pelo menos uma alternativa deve ser selecionada.");
        }

        if (request.text) {
            throw new BadRequestException("Questões fechadas não recebem texto de resposta.");
        }

        // Validar regras por tipo
        if (question.type === QuestionType.TRUE_FALSE) {
            if (request.alternativeUuids.length !== 1) {
                throw new BadRequestException(
                    "Questões de verdadeiro ou falso devem ter exatamente uma alternativa selecionada.",
                );
            }
        }

        // Buscar todas as alternativas da questão que foram selecionadas pelo usuário
        const selectedAlternatives = question.alternatives.filter((alt) =>
            request.alternativeUuids?.includes(alt.uuid),
        );

        if (selectedAlternatives.length !== request.alternativeUuids.length) {
            throw new NotFoundException("Uma ou mais alternativas informadas não pertencem a esta questão.");
        }

        // Todas as alternativas corretas do gabarito
        const correctAlternativeUuids = question.alternatives
            .filter((a) => a.isCorrect)
            .map((a) => a.uuid)
            .sort();

        const userSelectedUuids = selectedAlternatives.map((a) => a.uuid).sort();

        // Está correto se o usuário marcou EXATAMENTE todas as corretas e nenhuma incorreta
        const isCorrect =
            correctAlternativeUuids.length === userSelectedUuids.length &&
            correctAlternativeUuids.every((uuid, uuidx) => uuid === userSelectedUuids[uuidx]);

        return await this.repository.create({
            alternativeUuids: selectedAlternatives.map((a) => a.uuid),
            isCorrect,
            questionId: question.id,
        });
    }

    async getAllAnswers(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
        pagination: PaginationQueryDto,
    ): Promise<AnswerPaginationResponse> {
        const answers = await this.repository.findAllByQuestion(
            { questionUuid, collectionUuid, workspaceUuid, userId },
            pagination,
        );

        if (answers.data.length === 0) {
            throw new NotFoundException("Nenhuma resposta encontrada.");
        }

        return answers;
    }

    async getAnswer(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
        answerUuid: string,
    ): Promise<Answer> {
        const answer = await this.repository.findByUuid({
            uuid: answerUuid,
            questionUuid,
            collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!answer) {
            throw new NotFoundException("Resposta não encontrada.");
        }

        return answer;
    }

    async deleteAnswer(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
        answerUuid: string,
    ): Promise<void> {
        const answer = await this.repository.findByUuid({
            uuid: answerUuid,
            questionUuid,
            collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!answer) {
            throw new NotFoundException("Resposta não encontrada.");
        }

        await this.repository.delete(answer.id);
    }
}
