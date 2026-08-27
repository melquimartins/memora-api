export class AnswerResponseDto {
    uuid: string;
    text: string | null;
    alternativeUuid: string | null;
    isCorrect: boolean;
    createdAt: Date;
    updatedAt: Date;
}
