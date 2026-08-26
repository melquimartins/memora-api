import { NotFoundException } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import { PaginationQueryDto } from "../../../shared/dto/pagination-query.dto";
import { CreateWorkspaceRequestDto } from "../dto/create-workspace-request.dto";
import { UpdateWorkspaceRequestDto } from "../dto/update-workspace-request.dto";
import { WorkspaceRepository } from "../workspace.repository";
import { WorkspaceService } from "../workspace.service";
import { WorkspacePaginationResponse } from "../workspace.types";

describe("WorkspaceService", () => {
    let service: WorkspaceService;

    const mockWorkspaceRepository = {
        create: jest.fn(),
        findAllByUserId: jest.fn(),
        findByUuid: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
    };

    const mockUserId = 1;

    const mockWorkspace = {
        id: 1,
        uuid: "uuid-1",
        name: "Área de Trabalho de Teste",
        description: "Descrição de Teste",
        userId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
    };

    const mockPaginationResponse: WorkspacePaginationResponse = {
        data: [mockWorkspace],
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
                WorkspaceService,
                {
                    provide: WorkspaceRepository,
                    useValue: mockWorkspaceRepository,
                },
            ],
        }).compile();

        service = module.get<WorkspaceService>(WorkspaceService);
    });

    describe("createWorkspace", () => {
        it("deve criar uma área de trabalho com sucesso", async () => {
            const request: CreateWorkspaceRequestDto = {
                name: "Área de Trabalho de Teste",
                description: "Descrição de Teste",
            };

            mockWorkspaceRepository.create.mockResolvedValue(mockWorkspace);

            const result = await service.createWorkspace(mockUserId, request);

            expect(mockWorkspaceRepository.create).toHaveBeenCalledWith({
                name: request.name,
                description: request.description,
                userId: mockUserId,
            });
            expect(result).toEqual(mockWorkspace);
        });
    });

    describe("getAllWorkspaces", () => {
        const pagination: PaginationQueryDto = {
            page: 1,
            pageSize: 10,
            skip: 0,
        };

        it("deve retornar as áreas de trabalho paginadas do usuário", async () => {
            mockWorkspaceRepository.findAllByUserId.mockResolvedValue(mockPaginationResponse);

            const result = await service.getAllWorkspaces(mockUserId, pagination);

            expect(mockWorkspaceRepository.findAllByUserId).toHaveBeenCalledWith(mockUserId, pagination);
            expect(result).toEqual(mockPaginationResponse);
        });

        it("deve lançar NotFoundException quando nenhuma área de trabalho for encontrada", async () => {
            mockWorkspaceRepository.findAllByUserId.mockResolvedValue({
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

            await expect(service.getAllWorkspaces(mockUserId, pagination)).rejects.toThrow(NotFoundException);
            expect(mockWorkspaceRepository.findAllByUserId).toHaveBeenCalledWith(mockUserId, pagination);
        });
    });

    describe("getWorkspace", () => {
        it("deve retornar a área de trabalho quando encontrada", async () => {
            mockWorkspaceRepository.findByUuid.mockResolvedValue(mockWorkspace);

            const result = await service.getWorkspace(mockUserId, mockWorkspace.uuid);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(result).toEqual(mockWorkspace);
        });

        it("deve lançar NotFoundException quando a área de trabalho não for encontrada", async () => {
            mockWorkspaceRepository.findByUuid.mockResolvedValue(null);

            await expect(service.getWorkspace(mockUserId, mockWorkspace.uuid)).rejects.toThrow(NotFoundException);
            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
        });
    });

    describe("updateWorkspace", () => {
        it("deve atualizar a área de trabalho com os novos dados", async () => {
            const request: UpdateWorkspaceRequestDto = {
                name: "Novo Nome",
                description: "Nova Descrição",
            };

            const updatedWorkspace = {
                ...mockWorkspace,
                name: request.name,
                description: request.description,
            };

            mockWorkspaceRepository.findByUuid.mockResolvedValue(mockWorkspace);
            mockWorkspaceRepository.update.mockResolvedValue(updatedWorkspace);

            const result = await service.updateWorkspace(mockUserId, mockWorkspace.uuid, request);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(mockWorkspaceRepository.update).toHaveBeenCalledWith(mockWorkspace.id, {
                name: request.name,
                description: request.description,
            });
            expect(result).toEqual(updatedWorkspace);
        });

        it("deve manter os valores existentes caso os campos opcionais não sejam informados", async () => {
            const request: UpdateWorkspaceRequestDto = {};

            mockWorkspaceRepository.findByUuid.mockResolvedValue(mockWorkspace);
            mockWorkspaceRepository.update.mockResolvedValue(mockWorkspace);

            const result = await service.updateWorkspace(mockUserId, mockWorkspace.uuid, request);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(mockWorkspaceRepository.update).toHaveBeenCalledWith(mockWorkspace.id, {
                name: mockWorkspace.name,
                description: mockWorkspace.description,
            });
            expect(result).toEqual(mockWorkspace);
        });

        it("deve lançar NotFoundException quando a área de trabalho para atualização não existir", async () => {
            const request: UpdateWorkspaceRequestDto = { name: "Novo Nome" };

            mockWorkspaceRepository.findByUuid.mockResolvedValue(null);

            await expect(service.updateWorkspace(mockUserId, mockWorkspace.uuid, request)).rejects.toThrow(
                NotFoundException,
            );
            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(mockWorkspaceRepository.update).not.toHaveBeenCalled();
        });
    });

    describe("deleteWorkspace", () => {
        it("deve remover a área de trabalho quando encontrada", async () => {
            mockWorkspaceRepository.findByUuid.mockResolvedValue(mockWorkspace);
            mockWorkspaceRepository.delete.mockResolvedValue(undefined);

            await service.deleteWorkspace(mockUserId, mockWorkspace.uuid);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(mockWorkspaceRepository.delete).toHaveBeenCalledWith(mockWorkspace.id);
        });

        it("deve lançar NotFoundException quando a área de trabalho para exclusão não for encontrada", async () => {
            mockWorkspaceRepository.findByUuid.mockResolvedValue(null);

            await expect(service.deleteWorkspace(mockUserId, mockWorkspace.uuid)).rejects.toThrow(NotFoundException);

            expect(mockWorkspaceRepository.findByUuid).toHaveBeenCalledWith(mockWorkspace.uuid, mockUserId);
            expect(mockWorkspaceRepository.delete).not.toHaveBeenCalled();
        });
    });
});
