import { Injectable } from "@nestjs/common";
import { Alternative, Question } from "generated/prisma/client";
import { QuestionResponseDto } from "./dto/question-response.dto";

@Injectable()
export class QuestionMapper {
    toResponse(question: Question & { alternatives: Alternative[] }): QuestionResponseDto {
        return {
            uuid: question.uuid,
            title: question.title,
            type: question.type,
            expectedAnswer: question.expectedAnswer || undefined,
            alternatives: question.alternatives.map((alternative) => ({
                uuid: alternative.uuid,
                text: alternative.text,
                isCorrect: alternative.isCorrect,
                createdAt: alternative.createdAt,
                updatedAt: alternative.updatedAt,
            })),
            createdAt: question.createdAt,
            updatedAt: question.updatedAt,
        };
    }

    toResponseList(questions: (Question & { alternatives: Alternative[] })[]): QuestionResponseDto[] {
        return questions.map((question) => this.toResponse(question));
    }
}
