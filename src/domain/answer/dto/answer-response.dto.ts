export class AnswerResponseDto {
    uuid: string;
    text: string | null;
    alternativeUuids: string[];
    isCorrect: boolean;
    createdAt: Date;
    updatedAt: Date;
}
