import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { QuestionType } from "generated/prisma/enums";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { CollectionRepository } from "../collection/collection.repository";
import { CreateQuestionRequestDto } from "./dto/create-question-request.dto";
import { UpdateQuestionRequestDto } from "./dto/update-question-request.dto";
import { QuestionRepository } from "./question.repository";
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

            if (request.alternatives && request.alternatives.length > 0) {
                throw new BadRequestException("Questão aberta não pode ter alternativas.");
            }
        } else {
            if (request.expectedAnswer) {
                throw new BadRequestException(
                    "Questão de verdadeiro/falso ou múltipla escolha não pode ter resposta de questão aberta.",
                );
            }

            if (!request.alternatives || request.alternatives.length === 0) {
                throw new BadRequestException(
                    "Questões de múltipla escolha ou verdadeiro/falso devem conter alternativas.",
                );
            }

            if (request.alternatives.length < 2) {
                throw new BadRequestException(
                    "Questões de múltipla escolha ou verdadeiro/falso devem ter no mínimo 2 alternativas.",
                );
            }

            if (request.type === QuestionType.TRUE_FALSE) {
                const correctAlternatives = request.alternatives.filter((alternative) => alternative.isCorrect);

                if (correctAlternatives.length !== 1) {
                    throw new BadRequestException(
                        "Questão de verdadeiro/falso deve ter apenas uma alternativa correta.",
                    );
                }
            }

            if (request.type === QuestionType.MULTIPLE_CHOICE) {
                const correctAlternatives = request.alternatives.filter((alternative) => alternative.isCorrect);

                if (correctAlternatives.length === 0) {
                    throw new BadRequestException(
                        "Questão de múltipla escolha deve ter pelo menos uma alternativa correta.",
                    );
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

        const effectiveType = request.type ?? question.type;

        if (effectiveType === QuestionType.OPEN) {
            const effectiveExpectedAnswer =
                request.expectedAnswer !== undefined ? request.expectedAnswer : question.expectedAnswer;

            if (!effectiveExpectedAnswer) {
                throw new BadRequestException("Questão aberta deve ter uma resposta.");
            }

            if (request.alternatives !== undefined && request.alternatives.length > 0) {
                throw new BadRequestException("Questão aberta não pode ter alternativas.");
            }
        } else {
            if (request.expectedAnswer) {
                throw new BadRequestException(
                    "Questão de verdadeiro/falso ou múltipla escolha não pode ter resposta de questão aberta.",
                );
            }

            // Se a questão era OPEN e mudou para MULTIPLE_CHOICE/TRUE_FALSE, é obrigatório enviar alternativas
            if (question.type === QuestionType.OPEN && (!request.alternatives || request.alternatives.length === 0)) {
                throw new BadRequestException(
                    "Ao alterar o tipo para múltipla escolha ou verdadeiro/falso, você deve fornecer as alternativas.",
                );
            }

            if (request.alternatives !== undefined) {
                if (request.alternatives.length === 0) {
                    throw new BadRequestException(
                        "Questões de múltipla escolha ou verdadeiro/falso devem conter alternativas.",
                    );
                }

                if (request.alternatives.length < 2) {
                    throw new BadRequestException(
                        "Questões de múltipla escolha ou verdadeiro/falso devem ter no mínimo 2 alternativas.",
                    );
                }

                const existingAlternativesMap = new Map(question.alternatives.map((alt) => [alt.uuid, alt]));

                for (const alt of request.alternatives) {
                    if (alt.uuid && !existingAlternativesMap.has(alt.uuid)) {
                        throw new BadRequestException(`Alternativa com UUID '${alt.uuid}' não pertence a esta questão.`);
                    }
                }

                // Lista final enviada no payload (com ou sem uuid)
                const finalAlternatives = request.alternatives.map((alt) => {
                    const existing = alt.uuid ? existingAlternativesMap.get(alt.uuid) : null;
                    return {
                        text: alt.text,
                        isCorrect: alt.isCorrect !== undefined ? alt.isCorrect : (existing?.isCorrect ?? false),
                    };
                });

                if (effectiveType === QuestionType.TRUE_FALSE) {
                    const correctAlternatives = finalAlternatives.filter((alt) => alt.isCorrect);

                    if (correctAlternatives.length !== 1) {
                        throw new BadRequestException(
                            "Questão de verdadeiro/falso deve ter apenas uma alternativa correta.",
                        );
                    }
                }

                if (effectiveType === QuestionType.MULTIPLE_CHOICE) {
                    const correctAlternatives = finalAlternatives.filter((alt) => alt.isCorrect);

                    if (correctAlternatives.length === 0) {
                        throw new BadRequestException(
                            "Questão de múltipla escolha deve ter pelo menos uma alternativa correta.",
                        );
                    }
                }
            }
        }

        return await this.repository.update(question.id, {
            title: request.title,
            type: request.type,
            expectedAnswer:
                effectiveType === QuestionType.OPEN
                    ? request.expectedAnswer
                    : null,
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
