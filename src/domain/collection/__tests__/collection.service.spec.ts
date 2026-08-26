import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { WorkspaceRepository } from "../../workspace/workspace.repository";
import { CollectionRepository } from "../collection.repository";
import { CollectionService } from "../collection.service";
import { CollectionPaginationResponse } from "../collection.types";
import { CreateCollectionRequestDto } from "../dto/create-collection-request.dto";
import { UpdateCollectionRequestDto } from "../dto/update-collection-request.dto";

describe("CollectionService", () => {
    let service: CollectionService;

    const mockCollectionRepository = {
        create: jest.fn(),
        findAllByWorkspace: jest.fn(),
        findByUuid: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };

    const mockWorkspaceRepository = {
        findByUuid: jest.fn(),
    };

    const mockUserId = 1;
    const mockWorkspaceUuid = "workspace-uuid-1";

    const mockWorkspace = {
        id: 1,
        uuid: mockWorkspaceUuid,
        name: "Workspace Teste",
        description: "Desc",
        userId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockCollection = {
        id: 10,
        uuid: "collection-uuid-10",
        name: "Coleção de Teste",
        description: "Descrição de Teste",
        workspaceId: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockPaginationResponse: CollectionPaginationResponse = {
        data: [mockCollection],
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
                CollectionService,
                {
                    provide: CollectionRepository,
                    useValue: mockCollectionRepository,
                },
                {
                    provide: WorkspaceRepository,
                    useValue: mockWorkspaceRepository,
                },
            ],
        }).compile();

        service = module.get<CollectionService>(CollectionService);
    });

    describe("createCollection", () => {
        it("deve criar uma coleção com sucesso", async () => {
            const request: CreateCollectionRequestDto = {
                name: "Coleção Nova",
                description: "Descrição Nova",
            };

            mockWorkspaceRepository.findByUuid.mockResolvedValue(mockWorkspace);
            mockCollectionRepository.create.mockResolvedValue(mockCollection);

            const result = await service.createCollection(mockUserId, mockWorkspaceUuid, request);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspaceUuid, mockUserId);
            expect(mockCollectionRepository.create).toHaveBeenCalledWith({
                name: request.name,
                description: request.description,
                workspaceId: mockWorkspace.id,
            });
            expect(result).toEqual(mockCollection);
        });

        it("deve lançar NotFoundException quando o workspace não existir", async () => {
            mockWorkspaceRepository.findByUuid.mockResolvedValue(null);

            await expect(service.createCollection(mockUserId, mockWorkspaceUuid, { name: "Coleção" })).rejects.toThrow(
                NotFoundException,
            );
            expect(mockCollectionRepository.create).not.toHaveBeenCalled();
        });
    });

    describe("getAllCollections", () => {
        const pagination: PaginationQueryDto = { page: 1, pageSize: 10, skip: 0 };

        it("deve retornar a lista paginada de coleções", async () => {
            mockCollectionRepository.findAllByWorkspace.mockResolvedValue(mockPaginationResponse);

            const result = await service.getAllCollections(mockUserId, mockWorkspaceUuid, pagination);

            expect(mockCollectionRepository.findAllByWorkspace).toHaveBeenCalledWith(
                { userId: mockUserId, workspaceUuid: mockWorkspaceUuid },
                pagination,
            );
            expect(result).toEqual(mockPaginationResponse);
        });

        it("deve lançar NotFoundException quando nenhuma coleção for encontrada", async () => {
            mockCollectionRepository.findAllByWorkspace.mockResolvedValue({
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

            await expect(service.getAllCollections(mockUserId, mockWorkspaceUuid, pagination)).rejects.toThrow(
                NotFoundException,
            );
        });
    });

    describe("getCollection", () => {
        it("deve retornar a coleção quando encontrada", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);

            const result = await service.getCollection(mockUserId, mockWorkspaceUuid, mockCollection.uuid);

            expect(mockCollectionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockCollection.uuid,
                workspaceUuid: mockWorkspaceUuid,
                userId: mockUserId,
            });
            expect(result).toEqual(mockCollection);
        });

        it("deve lançar NotFoundException quando a coleção não for encontrada", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(null);

            await expect(service.getCollection(mockUserId, mockWorkspaceUuid, "inexistente")).rejects.toThrow(
                NotFoundException,
            );
        });
    });

    describe("updateCollection", () => {
        it("deve atualizar a coleção com sucesso", async () => {
            const request: UpdateCollectionRequestDto = { name: "Nome Atualizado" };
            const updated = { ...mockCollection, name: "Nome Atualizado" };

            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);
            mockCollectionRepository.update.mockResolvedValue(updated);

            const result = await service.updateCollection(mockUserId, mockWorkspaceUuid, mockCollection.uuid, request);

            expect(mockCollectionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockCollection.uuid,
                workspaceUuid: mockWorkspaceUuid,
                userId: mockUserId,
            });
            expect(mockCollectionRepository.update).toHaveBeenCalledWith(mockCollection.id, {
                name: request.name,
                description: mockCollection.description,
            });
            expect(result).toEqual(updated);
        });

        it("deve lançar NotFoundException quando tentar atualizar coleção inexistente", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(null);

            await expect(
                service.updateCollection(mockUserId, mockWorkspaceUuid, "inexistente", { name: "Novo" }),
            ).rejects.toThrow(NotFoundException);
            expect(mockCollectionRepository.update).not.toHaveBeenCalled();
        });
    });

    describe("deleteCollection", () => {
        it("deve remover a coleção com sucesso", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(mockCollection);
            mockCollectionRepository.delete.mockResolvedValue(undefined);

            await service.deleteCollection(mockUserId, mockWorkspaceUuid, mockCollection.uuid);

            expect(mockCollectionRepository.findByUuid).toHaveBeenCalledWith({
                uuid: mockCollection.uuid,
                workspaceUuid: mockWorkspaceUuid,
                userId: mockUserId,
            });
            expect(mockCollectionRepository.delete).toHaveBeenCalledWith(mockCollection.id);
        });

        it("deve lançar NotFoundException quando tentar deletar coleção inexistente", async () => {
            mockCollectionRepository.findByUuid.mockResolvedValue(null);

            await expect(service.deleteCollection(mockUserId, mockWorkspaceUuid, "inexistente")).rejects.toThrow(
                NotFoundException,
            );
            expect(mockCollectionRepository.delete).not.toHaveBeenCalled();
        });
    });
});
