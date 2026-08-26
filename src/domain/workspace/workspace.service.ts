import { Injectable, NotFoundException } from "@nestjs/common";
import { Workspace } from "generated/prisma/client";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { CreateWorkspaceRequestDto } from "./dto/create-workspace-request.dto";
import { UpdateWorkspaceRequestDto } from "./dto/update-workspace-request.dto";
import { WorkspaceRepository } from "./workspace.repository";
import { WorkspacePaginationResponse } from "./workspace.types";

@Injectable()
export class WorkspaceService {
    constructor(private readonly repository: WorkspaceRepository) {}

    async createWorkspace(userId: number, request: CreateWorkspaceRequestDto): Promise<Workspace> {
        const workspace = await this.repository.create({
            name: request.name,
            description: request.description,
            userId,
        });

        return workspace;
    }

    async getAllWorkspaces(userId: number, pagination: PaginationQueryDto): Promise<WorkspacePaginationResponse> {
        const workspaces = await this.repository.findAllByUserId(userId, pagination);

        if (workspaces.data.length === 0) {
            throw new NotFoundException("Nenhuma área de trabalho encontrada");
        }

        return workspaces;
    }

    async getWorkspace(userId: number, workspaceUuid: string): Promise<Workspace> {
        const workspace = await this.repository.findByUuid(workspaceUuid, userId);

        if (!workspace) {
            throw new NotFoundException("Área de trabalho não encontrada");
        }

        return workspace;
    }

    async updateWorkspace(
        userId: number,
        workspaceUuid: string,
        request: UpdateWorkspaceRequestDto,
    ): Promise<Workspace> {
        const workspace = await this.repository.findByUuid(workspaceUuid, userId);

        if (!workspace) {
            throw new NotFoundException("Área de trabalho não encontrada");
        }

        const updatedWorkspace = await this.repository.update(workspace.id, {
            name: request.name ?? workspace.name,
            description: request.description !== undefined ? request.description : workspace.description,
        });

        return updatedWorkspace;
    }

    async deleteWorkspace(userId: number, workspaceUuid: string): Promise<void> {
        const workspace = await this.repository.findByUuid(workspaceUuid, userId);

        if (!workspace) {
            throw new NotFoundException("Área de trabalho não encontrada");
        }

        await this.repository.delete(workspace.id);
    }
}
