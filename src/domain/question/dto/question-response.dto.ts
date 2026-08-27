import { QuestionType } from "generated/prisma/client";

type AlternativeResponse = {
    uuid: string;
    text: string;
    isCorrect?: boolean;
    createdAt: Date;
    updatedAt: Date;
};

export class QuestionResponseDto {
    uuid: string;
    title: string;
    expectedAnswer?: string;
    alternatives: AlternativeResponse[];
    type: QuestionType;
    createdAt: Date;
    updatedAt: Date;
}
