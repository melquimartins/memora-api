import { Prisma, QuestionType } from "generated/prisma/client";
import { PaginationMeta } from "@/shared/dto/pagination-query.dto";

export type Alternative = {
    text: string;
    isCorrect?: boolean;
};

export interface CreateQuestionParams {
    title: string;
    type: QuestionType;
    expectedAnswer?: string | null;
    alternatives: Alternative[];
    collectionId: number;
}

export type QuestionWithAlternatives = Prisma.QuestionGetPayload<{
    include: { alternatives: true };
}>;

export interface QuestionPaginationResponse {
    data: QuestionWithAlternatives[];
    meta: PaginationMeta;
}

export interface FindQuestionsParams {
    userId: number;
    workspaceUuid: string;
    collectionUuid: string;
}

export type UpdateAlternativeParam = {
    uuid?: string;
    text?: string;
    isCorrect?: boolean;
};

export interface UpdateQuestionParams {
    title?: string;
    type?: QuestionType;
    expectedAnswer?: string | null;
    alternatives?: UpdateAlternativeParam[];
}
