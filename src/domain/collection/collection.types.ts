import { Collection } from "generated/prisma/client";
import { PaginationMeta } from "@/shared/dto/pagination-query.dto";

export interface CollectionPaginationResponse {
    data: Collection[];
    meta: PaginationMeta;
}

export interface CreateCollectionParams {
    name: string;
    description?: string | null;
    workspaceId: number;
}

export interface FindCollectionsParams {
    userId: number;
    workspaceUuid: string;
}

export interface UpdateCollectionParams {
    name?: string;
    description?: string | null;
}
