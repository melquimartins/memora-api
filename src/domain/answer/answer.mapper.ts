import { Injectable } from "@nestjs/common";
import { Answer } from "generated/prisma/client";
import { AnswerResponseDto } from "./dto/answer-response.dto";

@Injectable()
export class AnswerMapper {
    toResponse(answer: Answer): AnswerResponseDto {
        return {
            uuid: answer.uuid,
            text: answer.text,
            alternativeUuids: answer.alternativeUuids,
            isCorrect: answer.isCorrect,
            createdAt: answer.createdAt,
            updatedAt: answer.updatedAt,
        };
    }

    toResponseList(answers: Answer[]): AnswerResponseDto[] {
        return answers.map((answer) => this.toResponse(answer));
    }
}
