import { Workspace } from "generated/prisma/client";
import { PaginationMeta } from "@/shared/dto/pagination-query.dto";

export interface WorkspacePaginationResponse {
    data: Workspace[];
    meta: PaginationMeta;
}

export interface CreateWorkspaceParams {
    name: string;
    description?: string | null;
    userId: number;
}

export interface UpdateWorkspaceData {
    name?: string;
    description?: string | null;
}
