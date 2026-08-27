import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { QuestionRepository } from "../../question/question.repository";
import { AnswerRepository } from "../answer.repository";
import { AnswerService } from "../answer.service";
import { AnswerPaginationResponse } from "../answer.types";
import { CreateAnswerRequestDto } from "../dto/create-answer-request.dto";

describe("AnswerService", () => {
    let service: AnswerService;

    const mockAnswerRepository = {
        create: jest.fn(),
        findAllByQuestion: jest.fn(),
        findById: jest.fn(),
        findByUuid: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };

    const mockQuestionRepository = {
        findByUuid: jest.fn(),
    };

    const mockUserId = 1;
    const mockWorkspaceUuid = "workspace-uuid-1";
    const mockCollectionUuid = "collection-uuid-1";
    const mockQuestionUuid = "question-uuid-1";
    const mockAlternativeUuid = "alternative-uuid-1";

    const mockAlternative = {
        id: 30,
        uuid: mockAlternativeUuid,
        text: "Opção A",
        isCorrect: true,
        questionId: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockQuestion = {
        id: 10,
        uuid: mockQuestionUuid,
        title: "Questão 1",
        collectionId: 5,
        alternatives: [mockAlternative],
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockAnswer = {
        id: 20,
        uuid: "answer-uuid-20",
        text: "Resposta 1",
        isCorrect: true,
        alternativeUuids: [mockAlternativeUuid],
        questionId: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockPaginationResponse: AnswerPaginationResponse = {
        data: [mockAnswer],
        meta: {
            page: 1,
            pageSize: 10,
            totalItems: 1,
            totalPages: 1,
            hasPrevPage: false,
            hasNextPage: false,
        },
    };

    beforeEach(async () => {
        jest.clearAllMocks();

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AnswerService,
                {
                    provide: AnswerRepository,
                    useValue: mockAnswerRepository,
                },
                {
                    provide: QuestionRepository,
                    useValue: mockQuestionRepository,
                },
            ],
        }).compile();

        service = module.get<AnswerService>(AnswerService);
    });

    describe("createAnswer", () => {
        it("deve criar uma resposta com sucesso", async () => {
            const request: CreateAnswerRequestDto = {
                alternativeUuids: [mockAlternativeUuid],
            };

            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);
            mockAnswerRepository.create.mockResolvedValue(mockAnswer);

            const result = await service.createAnswer(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestionUuid,
                request,
            );

            expect(mockQuestionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockQuestionUuid,
                collectionUuid: mockCollectionUuid,
                workspaceUuid: mockWorkspaceUuid,
                userId: mockUserId,
            });
            expect(mockAnswerRepository.create).toHaveBeenCalledWith({
                alternativeUuids: [mockAlternativeUuid],
                isCorrect: true,
                questionId: mockQuestion.id,
            });
            expect(result).toEqual(mockAnswer);
        });

        it("deve lançar NotFoundException quando a questão não for encontrada", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.createAnswer(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestionUuid, {
                    text: "Texto",
                }),
            ).rejects.toThrow(NotFoundException);
            expect(mockAnswerRepository.create).not.toHaveBeenCalled();
        });

        it("deve lançar NotFoundException quando a alternativa informada não for encontrada", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue({
                ...mockQuestion,
                alternatives: [],
            });

            await expect(
                service.createAnswer(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestionUuid, {
                    alternativeUuids: ["inexistente"],
                }),
            ).rejects.toThrow(NotFoundException);
            expect(mockAnswerRepository.create).not.toHaveBeenCalled();
        });
    });

    describe("getAllAnswers", () => {
        const pagination: PaginationQueryDto = { page: 1, pageSize: 10, skip: 0 };

        it("deve retornar lista paginada de respostas", async () => {
            mockAnswerRepository.findAllByQuestion.mockResolvedValue(mockPaginationResponse);

            const result = await service.getAllAnswers(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestionUuid,
                pagination,
            );

            expect(mockAnswerRepository.findAllByQuestion).toHaveBeenCalledWith(
                {
                    questionUuid: mockQuestionUuid,
                    collectionUuid: mockCollectionUuid,
                    workspaceUuid: mockWorkspaceUuid,
                    userId: mockUserId,
                },
                pagination,
            );
            expect(result).toEqual(mockPaginationResponse);
        });

        it("deve lançar NotFoundException quando nenhuma resposta for encontrada", async () => {
            mockAnswerRepository.findAllByQuestion.mockResolvedValue({
                data: [],
                meta: {
                    page: 1,
                    pageSize: 10,
                    totalItems: 0,
                    totalPages: 0,
                    hasPrevPage: false,
                    hasNextPage: false,
                },
            });

            await expect(
                service.getAllAnswers(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestionUuid, pagination),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe("getAnswer", () => {
        it("deve retornar a resposta quando encontrada", async () => {
            mockAnswerRepository.findByUuid.mockResolvedValue(mockAnswer);

            const result = await service.getAnswer(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestionUuid,
                mockAnswer.uuid,
            );

            expect(mockAnswerRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockAnswer.uuid,
                questionUuid: mockQuestionUuid,
                collectionUuid: mockCollectionUuid,
                userId: mockUserId,
                workspaceUuid: mockWorkspaceUuid,
            });
            expect(result).toEqual(mockAnswer);
        });

        it("deve lançar NotFoundException quando a resposta não for encontrada", async () => {
            mockAnswerRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.getAnswer(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestionUuid, "inexistente"),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe("deleteAnswer", () => {
        it("deve remover a resposta com sucesso", async () => {
            mockAnswerRepository.findByUuid.mockResolvedValue(mockAnswer);
            mockAnswerRepository.delete.mockResolvedValue(undefined);

            await service.deleteAnswer(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestionUuid,
                mockAnswer.uuid,
            );

            expect(mockAnswerRepository.delete).toHaveBeenCalledWith(mockAnswer.id);
        });

        it("deve lançar NotFoundException ao tentar remover resposta inexistente", async () => {
            mockAnswerRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.deleteAnswer(
                    mockUserId,
                    mockWorkspaceUuid,
                    mockCollectionUuid,
                    mockQuestionUuid,
                    "inexistente",
                ),
            ).rejects.toThrow(NotFoundException);
        });
    });
});
