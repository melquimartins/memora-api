import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { QuestionRepository } from "./question.repository";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { QuestionType } from "generated/prisma/enums";
import { CollectionRepository } from "../collection/collection.repository";
import { CreateQuestionRequestDto } from "./dto/create-question-request.dto";
import { UpdateQuestionRequestDto } from "./dto/update-question-request.dto";
import { QuestionPaginationResponse, QuestionWithAlternatives } from "./question.types";

@Injectable()
export class QuestionService {
    constructor(
        private readonly repository: QuestionRepository,
        private readonly collectionRepository: CollectionRepository,
    ) {}

    async createQuestion(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        request: CreateQuestionRequestDto,
    ): Promise<QuestionWithAlternatives> {
        const collection = await this.collectionRepository.findByUuid({
            uuid: collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!collection) {
            throw new NotFoundException("Coleção não encontrada.");
        }

        if (request.type === QuestionType.OPEN) {
            if (!request.expectedAnswer) {
                throw new BadRequestException("Questão aberta deve ter uma resposta.");
            }

            if (request.alternatives && request.alternatives.length !== 0) {
                throw new BadRequestException("Questão aberta não pode ter alternativas.");
            }
        } else {
            if (request.alternatives) {
                if (
                    (request.type === QuestionType.TRUE_FALSE || request.type === QuestionType.MULTIPLE_CHOICE) &&
                    request.expectedAnswer
                ) {
                    throw new BadRequestException(
                        "Questão de verdadeiro/falso ou múltipla escolha não pode ter resposta de questão aberta.",
                    );
                }

                if (!request.alternatives || request.alternatives.length === 0) {
                    throw new BadRequestException(
                        "Questões de múltipla escolha ou verdadeiro/falso devem conter alternativas.",
                    );
                }

                if (request.type === QuestionType.TRUE_FALSE) {
                    if (request.alternatives.length < 2) {
                        throw new BadRequestException("Questão de verdadeiro/falso deve ter no mínimo 2 alternativas.");
                    }

                    const correctAlternatives = request.alternatives.filter((alternative) => alternative.isCorrect);

                    if (correctAlternatives.length !== 1) {
                        throw new BadRequestException(
                            "Questão de verdadeiro/falso deve ter apenas uma alternativa correta.",
                        );
                    }
                }

                if (request.type === QuestionType.MULTIPLE_CHOICE) {
                    if (request.alternatives.length < 2) {
                        throw new BadRequestException(
                            "Questão de múltipla escolha deve ter pelo menos 2 alternativas.",
                        );
                    }

                    const correctAlternatives = request.alternatives.filter((alternative) => alternative.isCorrect);

                    if (correctAlternatives.length === 0) {
                        throw new BadRequestException(
                            "Questão de múltipla escolha deve ter pelo menos uma alternativa correta.",
                        );
                    }
                }
            }
        }

        return await this.repository.create({
            title: request.title,
            type: request.type,
            expectedAnswer: request.expectedAnswer,
            alternatives: request.alternatives ?? [],
            collectionId: collection.id,
        });
    }

    async getAllQuestions(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        pagination: PaginationQueryDto,
    ): Promise<QuestionPaginationResponse> {
        const questions = await this.repository.findAllByCollection(
            { collectionUuid, userId, workspaceUuid },
            pagination,
        );

        if (questions.data.length === 0) {
            throw new NotFoundException("Nenhuma questão encontrada.");
        }

        return questions;
    }

    async getQuestion(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
    ): Promise<QuestionWithAlternatives> {
        const question = await this.repository.findByUuid({
            uuid: questionUuid,
            collectionUuid,
            userId,
            workspaceUuid,
        });

        if (!question) {
            throw new NotFoundException("Questão não encontrada.");
        }

        return question;
    }

    async updateQuestion(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
        request: UpdateQuestionRequestDto,
    ): Promise<QuestionWithAlternatives> {
        const question = await this.repository.findByUuid({
            uuid: questionUuid,
            collectionUuid,
            userId,
            workspaceUuid,
        });

        if (!question) {
            throw new NotFoundException("Questão não encontrada.");
        }

        return await this.repository.update(question.id, {
            title: request.title,
            type: request.type,
            expectedAnswer: request.expectedAnswer,
            alternatives: request.alternatives,
        });
    }

    async deleteQuestion(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        questionUuid: string,
    ): Promise<void> {
        const question = await this.repository.findByUuid({
            uuid: questionUuid,
            collectionUuid,
            userId,
            workspaceUuid,
        });

        if (!question) {
            throw new NotFoundException("Questão não encontrada.");
        }

        await this.repository.delete(question.id);
    }
}
