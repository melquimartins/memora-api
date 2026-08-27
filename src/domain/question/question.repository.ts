import { Injectable } from "@nestjs/common";
import { QuestionType } from "generated/prisma/client";
import { PrismaService } from "@/db/prisma.service";
import { PaginationParams } from "@/shared/dto/pagination-query.dto";
import {
    CreateQuestionParams,
    FindQuestionsParams,
    QuestionPaginationResponse,
    QuestionWithAlternatives,
    UpdateQuestionParams,
} from "./question.types";

export abstract class QuestionRepository {
    abstract create(data: CreateQuestionParams): Promise<QuestionWithAlternatives>;

    abstract findAllByCollection(
        where: FindQuestionsParams,
        pagination: PaginationParams,
    ): Promise<QuestionPaginationResponse>;

    abstract findById(where: {
        id: number;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<QuestionWithAlternatives | null>;
    abstract findByUuid(where: {
        uuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<QuestionWithAlternatives | null>;

    abstract update(id: number, data: UpdateQuestionParams): Promise<QuestionWithAlternatives>;

    abstract delete(id: number): Promise<void>;
}

@Injectable()
export class PrismaQuestionRepository extends PrismaService implements QuestionRepository {
    async create(data: CreateQuestionParams): Promise<QuestionWithAlternatives> {
        return await this.question.create({
            data: {
                title: data.title,
                type: data.type,
                expectedAnswer: data.expectedAnswer,
                collection: {
                    connect: {
                        id: data.collectionId,
                    },
                },
                alternatives: {
                    create: data.alternatives.map((alternative) => ({
                        text: alternative.text,
                        isCorrect: alternative.isCorrect ?? false,
                    })),
                },
            },
            include: {
                alternatives: true,
            },
        });
    }

    async findAllByCollection(
        where: FindQuestionsParams,
        pagination: PaginationParams,
    ): Promise<QuestionPaginationResponse> {
        const { page, pageSize, skip } = pagination;

        const [items, totalItems] = await this.$transaction([
            this.question.findMany({
                where: {
                    collection: {
                        uuid: where.collectionUuid,
                        workspace: {
                            uuid: where.workspaceUuid,
                            userId: where.userId,
                        },
                    },
                },
                include: {
                    alternatives: true,
                },
                skip,
                take: pageSize,
            }),
            this.question.count({
                where: {
                    collection: {
                        uuid: where.collectionUuid,
                        workspace: {
                            uuid: where.workspaceUuid,
                            userId: where.userId,
                        },
                    },
                },
            }),
        ]);

        const totalPages = Math.ceil(totalItems / pageSize);

        return {
            data: items,
            meta: {
                page,
                pageSize,
                totalItems,
                totalPages,
                hasPrevPage: page > 1,
                hasNextPage: page < totalPages,
            },
        };
    }

    async findById(where: {
        id: number;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<QuestionWithAlternatives | null> {
        const { id, collectionUuid, workspaceUuid, userId } = where;

        return await this.question.findFirst({
            where: {
                id,
                collection: {
                    uuid: collectionUuid,
                    workspace: {
                        uuid: workspaceUuid,
                        userId,
                    },
                },
            },
            include: {
                alternatives: true,
            },
        });
    }

    async findByUuid(where: {
        uuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<QuestionWithAlternatives | null> {
        const { uuid, collectionUuid, workspaceUuid, userId } = where;

        return await this.question.findFirst({
            where: {
                uuid,
                collection: {
                    uuid: collectionUuid,
                    workspace: {
                        uuid: workspaceUuid,
                        userId,
                    },
                },
            },
            include: {
                alternatives: true,
            },
        });
    }

    async update(id: number, data: UpdateQuestionParams): Promise<QuestionWithAlternatives> {
        const { title, type, expectedAnswer, alternatives } = data;

        return await this.$transaction(async (tx) => {
            if (type === QuestionType.OPEN) {
                await tx.alternative.deleteMany({
                    where: { questionId: id },
                });
            } else if (alternatives !== undefined) {
                const receivedUuids = alternatives
                    .filter((alt) => alt.uuid !== undefined && alt.uuid !== null)
                    .map((alt) => alt.uuid as string);

                // Deleta alternativas existentes que não foram enviadas na requisição
                await tx.alternative.deleteMany({
                    where: {
                        questionId: id,
                        uuid: { notIn: receivedUuids },
                    },
                });

                // Atualiza existentes ou cria novas alternativas
                for (const alt of alternatives) {
                    if (alt.uuid) {
                        await tx.alternative.update({
                            where: { uuid: alt.uuid, questionId: id },
                            data: {
                                ...(alt.text !== undefined && { text: alt.text }),
                                ...(alt.isCorrect !== undefined && { isCorrect: alt.isCorrect }),
                            },
                        });
                    } else if (alt.text) {
                        await tx.alternative.create({
                            data: {
                                text: alt.text,
                                isCorrect: alt.isCorrect ?? false,
                                questionId: id,
                            },
                        });
                    }
                }
            }

            return await tx.question.update({
                where: { id },
                data: {
                    ...(title !== undefined && { title }),
                    ...(type !== undefined && { type }),
                    ...(expectedAnswer !== undefined && { expectedAnswer }),
                },
                include: {
                    alternatives: true,
                },
            });
        });
    }

    async delete(id: number): Promise<void> {
        await this.question.delete({
            where: { id },
        });
    }
}
