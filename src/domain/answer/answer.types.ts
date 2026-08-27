import { Answer } from "generated/prisma/client";
import { PaginationMeta } from "@/shared/dto/pagination-query.dto";

export interface AnswerPaginationResponse {
    data: Answer[];
    meta: PaginationMeta;
}

export interface CreateAnswerParams {
    text?: string;
    alternativeUuids?: string[];
    isCorrect?: boolean;
    questionId: number;
}

export interface FindAnswersParams {
    userId: number;
    workspaceUuid: string;
    collectionUuid: string;
    questionUuid: string;
}

export interface UpdateAnswerParams {
    text?: string | null;
    alternativeUuids?: string[];
    isCorrect?: boolean;
}
