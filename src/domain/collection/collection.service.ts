import { Injectable, NotFoundException } from "@nestjs/common";
import { Collection } from "generated/prisma/client";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { WorkspaceRepository } from "../workspace/workspace.repository";
import { CollectionRepository } from "./collection.repository";
import { CreateCollectionRequestDto } from "./dto/create-collection-request.dto";
import { UpdateCollectionRequestDto } from "./dto/update-collection-request.dto";

@Injectable()
export class CollectionService {
    constructor(
        private readonly repository: CollectionRepository,
        private readonly workspaceRepository: WorkspaceRepository,
    ) {}

    async createCollection(
        userId: number,
        workspaceUuid: string,
        request: CreateCollectionRequestDto,
    ): Promise<Collection> {
        const workspace = await this.workspaceRepository.findByUuid(workspaceUuid, userId);

        if (!workspace) {
            throw new NotFoundException("Área de trabalho não encontrada.");
        }

        const collection = await this.repository.create({
            name: request.name,
            description: request.description,
            workspaceId: workspace.id,
        });

        return collection;
    }

    async getAllCollections(userId: number, workspaceUuid: string, pagination: PaginationQueryDto) {
        const collections = await this.repository.findAllByWorkspace({ userId, workspaceUuid }, pagination);

        if (collections.meta.totalItems === 0) {
            throw new NotFoundException("Nenhuma coleção encontrada.");
        }

        return collections;
    }

    async getCollection(userId: number, workspaceUuid: string, collectionUuid: string): Promise<Collection> {
        const collection = await this.repository.findByUuid({
            uuid: collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!collection) {
            throw new NotFoundException("Coleção não encontrada.");
        }

        return collection;
    }

    async updateCollection(
        userId: number,
        workspaceUuid: string,
        collectionUuid: string,
        request: UpdateCollectionRequestDto,
    ): Promise<Collection> {
        const collection = await this.repository.findByUuid({
            uuid: collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!collection) {
            throw new NotFoundException("Coleção não encontrada.");
        }

        const updatedCollection = await this.repository.update(collection.id, {
            name: request.name ?? collection.name,
            description: request.description !== undefined ? request.description : collection.description,
        });

        return updatedCollection;
    }

    async deleteCollection(userId: number, workspaceUuid: string, collectionUuid: string): Promise<void> {
        const collection = await this.repository.findByUuid({
            uuid: collectionUuid,
            workspaceUuid,
            userId,
        });

        if (!collection) {
            throw new NotFoundException("Coleção não encontrada.");
        }

        await this.repository.delete(collection.id);
    }
}
