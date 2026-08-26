import { Injectable } from "@nestjs/common";
import { Workspace } from "generated/prisma/client";
import { WorkspaceResponseDto } from "./dto/workspace-response.dto";

@Injectable()
export class WorkspaceMapper {
    toResponse(workspace: Workspace): WorkspaceResponseDto {
        return {
            uuid: workspace.uuid,
            name: workspace.name,
            description: workspace.description,
            createdAt: workspace.createdAt,
            updatedAt: workspace.updatedAt,
        };
    }

    toResponseList(workspaces: Workspace[]): WorkspaceResponseDto[] {
        return workspaces.map((workspace) => this.toResponse(workspace));
    }
}
