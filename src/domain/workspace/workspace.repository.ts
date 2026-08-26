import { Injectable } from "@nestjs/common";
import { Workspace } from "generated/prisma/client";

import { PrismaService } from "@/db/prisma.service";
import { PaginationParams } from "@/shared/dto/pagination-query.dto";
import { CreateWorkspaceParams, UpdateWorkspaceData, WorkspacePaginationResponse } from "./workspace.types";

export abstract class WorkspaceRepository {
    abstract create(data: CreateWorkspaceParams): Promise<Workspace>;

    abstract findAllByUserId(userId: number, pagination: PaginationParams): Promise<WorkspacePaginationResponse>;

    abstract findById(id: number, userId: number): Promise<Workspace | null>;
    abstract findByUuid(uuid: string, userId: number): Promise<Workspace | null>;

    abstract update(id: number, data: UpdateWorkspaceData): Promise<Workspace>;

    abstract delete(id: number): Promise<void>;
}

@Injectable()
export class PrismaWorkspaceRepository extends PrismaService implements WorkspaceRepository {
    async create(data: CreateWorkspaceParams): Promise<Workspace> {
        return await this.workspace.create({ data });
    }

    async findById(id: number, userId: number): Promise<Workspace | null> {
        return await this.workspace.findFirst({
            where: {
                id,
                userId,
            },
        });
    }

    async findByUuid(uuid: string, userId: number): Promise<Workspace | null> {
        return await this.workspace.findFirst({
            where: {
                uuid,
                userId,
            },
        });
    }

    async findAllByUserId(userId: number, pagination: PaginationParams): Promise<WorkspacePaginationResponse> {
        const { page, pageSize, skip } = pagination;

        const [items, totalItems] = await this.$transaction([
            this.workspace.findMany({
                where: { userId },
                skip,
                take: pageSize,
            }),
            this.workspace.count({ where: { userId } }),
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

    async update(id: number, data: UpdateWorkspaceData): Promise<Workspace> {
        return await this.workspace.update({
            where: { id },
            data,
        });
    }

    async delete(id: number): Promise<void> {
        await this.workspace.delete({
            where: { id },
        });
    }
}
