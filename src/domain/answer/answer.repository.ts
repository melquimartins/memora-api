import { Injectable } from "@nestjs/common";
import { Answer } from "generated/prisma/client";
import { PrismaService } from "@/db/prisma.service";
import { PaginationParams } from "@/shared/dto/pagination-query.dto";
import {
    AnswerPaginationResponse,
    CreateAnswerParams,
    FindAnswersParams,
    UpdateAnswerParams,
} from "./answer.types";

export abstract class AnswerRepository {
    abstract create(data: CreateAnswerParams): Promise<Answer>;

    abstract findAllByQuestion(
        where: FindAnswersParams,
        pagination: PaginationParams,
    ): Promise<AnswerPaginationResponse>;

    abstract findById(where: {
        id: number;
        questionUuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<Answer | null>;

    abstract findByUuid(where: {
        uuid: string;
        questionUuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<Answer | null>;

    abstract update(id: number, data: UpdateAnswerParams): Promise<Answer>;

    abstract delete(id: number): Promise<void>;
}

@Injectable()
export class PrismaAnswerRepository extends PrismaService implements AnswerRepository {
    async create(data: CreateAnswerParams): Promise<Answer> {
        return await this.answer.create({
            data,
        });
    }

    async findAllByQuestion(
        where: FindAnswersParams,
        pagination: PaginationParams,
    ): Promise<AnswerPaginationResponse> {
        const { page, pageSize, skip } = pagination;

        const whereCondition = {
            question: {
                uuid: where.questionUuid,
                collection: {
                    uuid: where.collectionUuid,
                    workspace: {
                        uuid: where.workspaceUuid,
                        userId: where.userId,
                    },
                },
            },
        };

        const [items, totalItems] = await this.$transaction([
            this.answer.findMany({
                where: whereCondition,
                skip,
                take: pageSize,
            }),
            this.answer.count({
                where: whereCondition,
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
        questionUuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<Answer | null> {
        const { id, questionUuid, collectionUuid, workspaceUuid, userId } = where;

        return await this.answer.findFirst({
            where: {
                id,
                question: {
                    uuid: questionUuid,
                    collection: {
                        uuid: collectionUuid,
                        workspace: {
                            uuid: workspaceUuid,
                            userId,
                        },
                    },
                },
            },
        });
    }

    async findByUuid(where: {
        uuid: string;
        questionUuid: string;
        collectionUuid: string;
        workspaceUuid: string;
        userId: number;
    }): Promise<Answer | null> {
        const { uuid, questionUuid, collectionUuid, workspaceUuid, userId } = where;

        return await this.answer.findFirst({
            where: {
                uuid,
                question: {
                    uuid: questionUuid,
                    collection: {
                        uuid: collectionUuid,
                        workspace: {
                            uuid: workspaceUuid,
                            userId,
                        },
                    },
                },
            },
        });
    }

    async update(id: number, data: UpdateAnswerParams): Promise<Answer> {
        return await this.answer.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<void> {
        await this.answer.delete({
            where: { id },
        });
    }
}
