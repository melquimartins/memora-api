import { BadRequestException, NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { QuestionType } from "generated/prisma/enums";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { CollectionRepository } from "../../collection/collection.repository";
import { CreateQuestionRequestDto } from "../dto/create-question-request.dto";
import { UpdateQuestionRequestDto } from "../dto/update-question-request.dto";
import { QuestionRepository } from "../question.repository";
import { QuestionService } from "../question.service";
import { QuestionPaginationResponse, QuestionWithAlternatives } from "../question.types";

describe("QuestionService", () => {
    let service: QuestionService;

    const mockQuestionRepository = {
        create: jest.fn(),
        findAllByCollection: jest.fn(),
        findByUuid: jest.fn(),
        findById: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };

    const mockCollectionRepository = {
        findByUuid: jest.fn(),
    };

    const mockUserId = 1;
    const mockWorkspaceUuid = "workspace-uuid-1";
    const mockCollectionUuid = "collection-uuid-1";

    const mockCollection = {
        id: 10,
        uuid: mockCollectionUuid,
        name: "Coleção Teste",
        description: "Descrição da Coleção",
        workspaceId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockQuestion: QuestionWithAlternatives = {
        id: 100,
        uuid: "question-uuid-100",
        title: "Qual a capital do Brasil?",
        type: QuestionType.MULTIPLE_CHOICE,
        expectedAnswer: null,
        collectionId: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
        alternatives: [
            {
                id: 1,
                uuid: "alt-uuid-1",
                text: "Brasília",
                isCorrect: true,
                questionId: 100,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
            {
                id: 2,
                uuid: "alt-uuid-2",
                text: "Rio de Janeiro",
                isCorrect: false,
                questionId: 100,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ],
    };

    const mockOpenQuestion: QuestionWithAlternatives = {
        id: 101,
        uuid: "question-uuid-101",
        title: "Explique o que é o NestJS",
        type: QuestionType.OPEN,
        expectedAnswer: "Um framework Node.js progressivo para construção de aplicações do lado do servidor.",
        collectionId: 10,
        createdAt: new Date(),
        updatedAt: new Date(),
        alternatives: [],
    };

    const mockPaginationResponse: QuestionPaginationResponse = {
        data: [mockQuestion],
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
                QuestionService,
                {
                    provide: QuestionRepository,
                    useValue: mockQuestionRepository,
                },
                {
                    provide: CollectionRepository,
                    useValue: mockCollectionRepository,
                },
            ],
        }).compile();

        service = module.get<QuestionService>(QuestionService);
    });

    describe("createQuestion", () => {
        it("deve criar uma questão aberta com sucesso", async () => {
            const request: CreateQuestionRequestDto = {
                title: "O que é o Prisma?",
                type: QuestionType.OPEN,
                expectedAnswer: "Um ORM para Node.js e TypeScript.",
            };

            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);
            mockQuestionRepository.create.mockResolvedValue(mockOpenQuestion);

            const result = await service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, request);

            expect(mockCollectionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockCollectionUuid,
                workspaceUuid: mockWorkspaceUuid,
                userId: mockUserId,
            });
            expect(mockQuestionRepository.create).toHaveBeenCalledWith({
                title: request.title,
                type: request.type,
                expectedAnswer: request.expectedAnswer,
                alternatives: [],
                collectionId: mockCollection.id,
            });
            expect(result).toEqual(mockOpenQuestion);
        });

        it("deve criar uma questão de múltipla escolha com sucesso", async () => {
            const request: CreateQuestionRequestDto = {
                title: "Qual a capital do Brasil?",
                type: QuestionType.MULTIPLE_CHOICE,
                alternatives: [
                    { text: "Brasília", isCorrect: true },
                    { text: "Rio de Janeiro", isCorrect: false },
                ],
            };

            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);
            mockQuestionRepository.create.mockResolvedValue(mockQuestion);

            const result = await service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, request);

            expect(mockQuestionRepository.create).toHaveBeenCalledWith({
                title: request.title,
                type: request.type,
                expectedAnswer: undefined,
                alternatives: request.alternatives,
                collectionId: mockCollection.id,
            });
            expect(result).toEqual(mockQuestion);
        });

        it("deve lançar NotFoundException quando a coleção não for encontrada", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, "inexistente", {
                    title: "Teste",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta",
                }),
            ).rejects.toThrow(NotFoundException);
            expect(mockQuestionRepository.create).not.toHaveBeenCalled();
        });

        it("deve lançar BadRequestException para questão aberta sem resposta", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Questão aberta sem resposta",
                    type: QuestionType.OPEN,
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para questão aberta contendo alternativas", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Questão aberta com alternativas",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta",
                    alternatives: [{ text: "Alt 1", isCorrect: true }],
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para questão fechada com expectedAnswer", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Questão fechada com resposta de aberta",
                    type: QuestionType.MULTIPLE_CHOICE,
                    expectedAnswer: "Resposta inválida",
                    alternatives: [
                        { text: "Alt 1", isCorrect: true },
                        { text: "Alt 2", isCorrect: false },
                    ],
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para questão fechada sem alternativas", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Questão fechada sem alternativas",
                    type: QuestionType.MULTIPLE_CHOICE,
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para questão fechada com menos de 2 alternativas", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Questão com apenas 1 alternativa",
                    type: QuestionType.MULTIPLE_CHOICE,
                    alternatives: [{ text: "Alt 1", isCorrect: true }],
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para TRUE_FALSE com mais ou menos de 1 alternativa correta", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "V ou F sem correta",
                    type: QuestionType.TRUE_FALSE,
                    alternatives: [
                        { text: "V", isCorrect: false },
                        { text: "F", isCorrect: false },
                    ],
                }),
            ).rejects.toThrow(BadRequestException);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "V ou F com 2 corretas",
                    type: QuestionType.TRUE_FALSE,
                    alternatives: [
                        { text: "V", isCorrect: true },
                        { text: "F", isCorrect: true },
                    ],
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException para MULTIPLE_CHOICE sem nenhuma alternativa correta", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            await expect(
                service.createQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, {
                    title: "Múltipla escolha sem correta",
                    type: QuestionType.MULTIPLE_CHOICE,
                    alternatives: [
                        { text: "Opção 1", isCorrect: false },
                        { text: "Opção 2", isCorrect: false },
                    ],
                }),
            ).rejects.toThrow(BadRequestException);
        });
    });

    describe("getAllQuestions", () => {
        const pagination: PaginationQueryDto = { page: 1, pageSize: 10, skip: 0 };

        it("deve retornar as questões paginadas com sucesso", async () => {
            mockQuestionRepository.findAllByCollection.mockResolvedValue(mockPaginationResponse);

            const result = await service.getAllQuestions(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                pagination,
            );

            expect(mockQuestionRepository.findAllByCollection).toHaveBeenCalledWith(
                { collectionUuid: mockCollectionUuid, userId: mockUserId, workspaceUuid: mockWorkspaceUuid },
                pagination,
            );
            expect(result).toEqual(mockPaginationResponse);
        });

        it("deve lançar NotFoundException quando não encontrar questões", async () => {
            mockQuestionRepository.findAllByCollection.mockResolvedValue({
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
                service.getAllQuestions(mockUserId, mockWorkspaceUuid, mockCollectionUuid, pagination),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe("getQuestion", () => {
        it("deve retornar uma questão pelo UUID com sucesso", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);

            const result = await service.getQuestion(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestion.uuid,
            );

            expect(mockQuestionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockQuestion.uuid,
                collectionUuid: mockCollectionUuid,
                userId: mockUserId,
                workspaceUuid: mockWorkspaceUuid,
            });
            expect(result).toEqual(mockQuestion);
        });

        it("deve lançar NotFoundException quando a questão não existir", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.getQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, "inexistente"),
            ).rejects.toThrow(NotFoundException);
        });
    });

    describe("updateQuestion", () => {
        it("deve atualizar o título da questão com sucesso", async () => {
            const request: UpdateQuestionRequestDto = {
                title: "Novo Título da Questão",
            };
            const updated = { ...mockQuestion, title: "Novo Título da Questão" };

            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);
            mockQuestionRepository.update.mockResolvedValue(updated);

            const result = await service.updateQuestion(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestion.uuid,
                request,
            );

            expect(mockQuestionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockQuestion.uuid,
                collectionUuid: mockCollectionUuid,
                userId: mockUserId,
                workspaceUuid: mockWorkspaceUuid,
            });
            expect(mockQuestionRepository.update).toHaveBeenCalledWith(mockQuestion.id, {
                title: request.title,
                type: undefined,
                expectedAnswer: null,
                alternatives: undefined,
            });
            expect(result).toEqual(updated);
        });

        it("deve sincronizar e atualizar alternativas com sucesso", async () => {
            const request: UpdateQuestionRequestDto = {
                alternatives: [
                    { uuid: "alt-uuid-1", text: "Brasília Atualizada", isCorrect: true },
                    { text: "São Paulo", isCorrect: false },
                ],
            };

            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);
            mockQuestionRepository.update.mockResolvedValue(mockQuestion);

            const result = await service.updateQuestion(
                mockUserId,
                mockWorkspaceUuid,
                mockCollectionUuid,
                mockQuestion.uuid,
                request,
            );

            expect(mockQuestionRepository.update).toHaveBeenCalledWith(mockQuestion.id, {
                title: undefined,
                type: undefined,
                expectedAnswer: null,
                alternatives: request.alternatives,
            });
            expect(result).toEqual(mockQuestion);
        });

        it("deve lançar NotFoundException ao tentar atualizar questão inexistente", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.updateQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, "inexistente", {
                    title: "Teste",
                }),
            ).rejects.toThrow(NotFoundException);
            expect(mockQuestionRepository.update).not.toHaveBeenCalled();
        });

        it("deve lançar BadRequestException se tentar atualizar questão para OPEN sem expectedAnswer", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);

            await expect(
                service.updateQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestion.uuid, {
                    type: QuestionType.OPEN,
                }),
            ).rejects.toThrow(BadRequestException);
        });

        it("deve lançar BadRequestException se tentar atualizar alternativa com UUID de outra questão", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);

            await expect(
                service.updateQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestion.uuid, {
                    alternatives: [
                        { uuid: "alt-de-outra-questao", text: "Texto", isCorrect: true },
                        { text: "Outro Texto", isCorrect: false },
                    ],
                }),
            ).rejects.toThrow(BadRequestException);
        });
    });

    describe("deleteQuestion", () => {
        it("deve remover a questão com sucesso", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(mockQuestion);
            mockQuestionRepository.delete.mockResolvedValue(undefined);

            await service.deleteQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, mockQuestion.uuid);

            expect(mockQuestionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockQuestion.uuid,
                collectionUuid: mockCollectionUuid,
                userId: mockUserId,
                workspaceUuid: mockWorkspaceUuid,
            });
            expect(mockQuestionRepository.delete).toHaveBeenCalledWith(mockQuestion.id);
        });

        it("deve lançar NotFoundException ao tentar remover questão inexistente", async () => {
            mockQuestionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.deleteQuestion(mockUserId, mockWorkspaceUuid, mockCollectionUuid, "inexistente"),
            ).rejects.toThrow(NotFoundException);
            expect(mockQuestionRepository.delete).not.toHaveBeenCalled();
        });
    });
});
