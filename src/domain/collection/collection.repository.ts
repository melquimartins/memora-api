import { Injectable } from "@nestjs/common";
import { Collection } from "generated/prisma/client";
import { PrismaService } from "@/db/prisma.service";
import { PaginationParams } from "@/shared/dto/pagination-query.dto";
import {
    CollectionPaginationResponse,
    CreateCollectionParams,
    FindCollectionsParams,
    UpdateCollectionParams,
} from "./collection.types";

export abstract class CollectionRepository {
    abstract create(data: CreateCollectionParams): Promise<Collection>;

    abstract findAllByWorkspace(
        where: FindCollectionsParams,
        pagination: PaginationParams,
    ): Promise<CollectionPaginationResponse>;

    abstract findById(where: { id: number; workspaceUuid: string; userId: number }): Promise<Collection | null>;
    abstract findByUuid(where: { uuid: string; workspaceUuid: string; userId: number }): Promise<Collection | null>;

    abstract update(id: number, data: UpdateCollectionParams): Promise<Collection>;

    abstract delete(id: number): Promise<void>;
}

@Injectable()
export class PrismaCollectionRepository extends PrismaService implements CollectionRepository {
    async create(data: CreateCollectionParams): Promise<Collection> {
        return await this.collection.create({ data });
    }

    async findAllByWorkspace(
        where: FindCollectionsParams,
        pagination: PaginationParams,
    ): Promise<CollectionPaginationResponse> {
        const { page, pageSize, skip } = pagination;

        const whereCondition = {
            workspace: {
                uuid: where.workspaceUuid,
                userId: where.userId,
            },
        };

        const [items, totalItems] = await this.$transaction([
            this.collection.findMany({
                where: whereCondition,
                skip,
                take: pageSize,
            }),
            this.collection.count({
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

    async findById(where: { id: number; workspaceUuid: string; userId: number }): Promise<Collection | null> {
        const { id, workspaceUuid, userId } = where;

        return await this.collection.findFirst({
            where: {
                id,
                workspace: {
                    uuid: workspaceUuid,
                    userId,
                },
            },
        });
    }

    async findByUuid(where: { uuid: string; workspaceUuid: string; userId: number }): Promise<Collection | null> {
        const { uuid, workspaceUuid, userId } = where;

        return await this.collection.findFirst({
            where: {
                uuid,
                workspace: {
                    uuid: workspaceUuid,
                    userId,
                },
            },
        });
    }

    async update(id: number, data: UpdateCollectionParams): Promise<Collection> {
        return await this.collection.update({
            where: { id },
            data: {
                name: data.name,
                description: data.description,
            },
        });
    }

    async delete(id: number): Promise<void> {
        await this.collection.delete({
            where: { id },
        });
    }
}
