import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";

import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { CreateWorkspaceRequestDto } from "../dto/create-workspace-request.dto";
import { UpdateWorkspaceRequestDto } from "../dto/update-workspace-request.dto";

describe("WorkspaceController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;
    let authCookie: string;
    let secondAuthCookie: string;

    const defaultUser = {
        name: "Usuário Workspace E2E",
        email: "workspace.e2e@exemplo.com",
        password: "senhaWorkspace@123",
    };

    const secondUser = {
        name: "Outro Usuário E2E",
        email: "outro.workspace@exemplo.com",
        password: "senhaWorkspace@123",
    };

    beforeAll(async () => {
        const module: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        }).compile();

        app = module.createNestApplication();
        prismaService = module.get<PrismaService>(PrismaService);

        app.use(cookieParser());
        app.setGlobalPrefix("api");
        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                stopAtFirstError: true,
                transform: true,
            }),
        );

        await app.init();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();

        const signUpRes = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(defaultUser)
            .expect(HttpStatus.CREATED);

        const cookies = signUpRes.headers["set-cookie"];
        authCookie = Array.isArray(cookies) ? cookies[0] : cookies;

        const secondSignUpRes = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(secondUser)
            .expect(HttpStatus.CREATED);

        const secondCookies = secondSignUpRes.headers["set-cookie"];
        secondAuthCookie = Array.isArray(secondCookies) ? secondCookies[0] : secondCookies;
    });

    beforeEach(async () => {
        await prismaService.workspace.deleteMany();
    });

    afterAll(async () => {
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();
        await app.close();
    });

    describe("POST /api/workspaces", () => {
        it("deve criar uma área de trabalho com sucesso para o usuário autenticado", async () => {
            const payload: CreateWorkspaceRequestDto = {
                name: "Minha Workspace",
                description: "Descrição de teste para a workspace",
            };

            const response = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.message).toBe("Área de trabalho criada com sucesso.");
            expect(response.body.data).toHaveProperty("uuid");
            expect(response.body.data.name).toBe(payload.name);
            expect(response.body.data.description).toBe(payload.description);
            expect(response.body.data).toHaveProperty("createdAt");
            expect(response.body.data).toHaveProperty("updatedAt");
        });

        it("deve criar uma área de trabalho sem descrição opcional", async () => {
            const payload = {
                name: "Workspace Sem Descrição",
            };

            const response = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.data.name).toBe(payload.name);
            expect(response.body.data.description).toBeNull();
        });

        it("deve retornar 401 ao tentar criar área de trabalho sem autenticação", async () => {
            const payload: CreateWorkspaceRequestDto = {
                name: "Workspace Não Autenticada",
            };

            await request(app.getHttpServer()).post("/api/workspaces").send(payload).expect(HttpStatus.UNAUTHORIZED);
        });

        it("deve retornar 400 se o nome tiver menos de 4 caracteres", async () => {
            const payload = {
                name: "abc",
            };

            await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.BAD_REQUEST);
        });

        it("deve retornar 400 se o payload contiver campos não permitidos", async () => {
            const payload = {
                name: "Workspace Válida",
                campoInvalido: "teste",
            };

            await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.BAD_REQUEST);
        });
    });

    describe("GET /api/workspaces", () => {
        it("deve retornar a lista paginada de áreas de trabalho do usuário autenticado", async () => {
            await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace 1", description: "Desc 1" });

            await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace 2", description: "Desc 2" });

            const response = await request(app.getHttpServer())
                .get("/api/workspaces?page=1&pageSize=10")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Áreas de trabalho obtidas com sucesso.");
            expect(response.body.data.data).toHaveLength(2);
            expect(response.body.data.meta).toEqual({
                page: 1,
                pageSize: 10,
                totalItems: 2,
                totalPages: 1,
                hasPrevPage: false,
                hasNextPage: false,
            });
        });

        it("deve retornar 404 quando o usuário não tiver nenhuma área de trabalho cadastrada", async () => {
            await request(app.getHttpServer())
                .get("/api/workspaces")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("não deve listar áreas de trabalho de outros usuários", async () => {
            await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace do User 1" });

            await request(app.getHttpServer())
                .get("/api/workspaces")
                .set("Cookie", [secondAuthCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 401 ao buscar áreas de trabalho sem autenticação", async () => {
            await request(app.getHttpServer()).get("/api/workspaces").expect(HttpStatus.UNAUTHORIZED);
        });
    });

    describe("GET /api/workspaces/:uuid", () => {
        it("deve retornar os detalhes de uma área de trabalho existente", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace Detalhes", description: "Detalhes" });

            const workspaceUuid = createRes.body.data.uuid;

            const response = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Área de trabalho obtida com sucesso.");
            expect(response.body.data.uuid).toBe(workspaceUuid);
            expect(response.body.data.name).toBe("Workspace Detalhes");
        });

        it("deve retornar 404 para um uuid de área de trabalho inexistente", async () => {
            await request(app.getHttpServer())
                .get("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 404 ao tentar obter área de trabalho pertencente a outro usuário", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace Privada" });

            const workspaceUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [secondAuthCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 401 ao tentar obter área de trabalho sem autenticação", async () => {
            await request(app.getHttpServer())
                .get("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .expect(HttpStatus.UNAUTHORIZED);
        });
    });

    describe("PATCH /api/workspaces/:uuid", () => {
        it("deve atualizar o nome e a descrição de uma área de trabalho com sucesso", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Nome Antigo", description: "Desc Antiga" });

            const workspaceUuid = createRes.body.data.uuid;

            const updatePayload: UpdateWorkspaceRequestDto = {
                name: "Nome Atualizado",
                description: "Desc Atualizada",
            };

            const response = await request(app.getHttpServer())
                .patch(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [authCookie])
                .send(updatePayload)
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Área de trabalho atualizada com sucesso.");
            expect(response.body.data.name).toBe("Nome Atualizado");
            expect(response.body.data.description).toBe("Desc Atualizada");
        });

        it("deve retornar 404 ao tentar atualizar área de trabalho inexistente", async () => {
            const updatePayload: UpdateWorkspaceRequestDto = {
                name: "Nome Atualizado",
            };

            await request(app.getHttpServer())
                .patch("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .set("Cookie", [authCookie])
                .send(updatePayload)
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 404 ao tentar atualizar área de trabalho de outro usuário", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace de Outro" });

            const workspaceUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .patch(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [secondAuthCookie])
                .send({ name: "Tentativa de Alteração" })
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 401 ao tentar atualizar área de trabalho sem autenticação", async () => {
            await request(app.getHttpServer())
                .patch("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .send({ name: "Nome Atualizado" })
                .expect(HttpStatus.UNAUTHORIZED);
        });
    });

    describe("DELETE /api/workspaces/:uuid", () => {
        it("deve remover uma área de trabalho com sucesso", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace para Deletar" });

            const workspaceUuid = createRes.body.data.uuid;

            const response = await request(app.getHttpServer())
                .delete(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Área de trabalho removida com sucesso.");

            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 404 ao tentar remover área de trabalho inexistente", async () => {
            await request(app.getHttpServer())
                .delete("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 404 ao tentar remover área de trabalho de outro usuário", async () => {
            const createRes = await request(app.getHttpServer())
                .post("/api/workspaces")
                .set("Cookie", [authCookie])
                .send({ name: "Workspace Intocável" });

            const workspaceUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .delete(`/api/workspaces/${workspaceUuid}`)
                .set("Cookie", [secondAuthCookie])
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 401 ao tentar remover área de trabalho sem autenticação", async () => {
            await request(app.getHttpServer())
                .delete("/api/workspaces/00000000-0000-0000-0000-000000000000")
                .expect(HttpStatus.UNAUTHORIZED);
        });
    });
});
