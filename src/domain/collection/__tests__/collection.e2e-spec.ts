import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";
import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { CreateCollectionRequestDto } from "../dto/create-collection-request.dto";
import { UpdateCollectionRequestDto } from "../dto/update-collection-request.dto";

describe("CollectionController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;
    let authCookie: string;
    let secondAuthCookie: string;
    let workspaceUuid: string;
    let secondWorkspaceUuid: string;

    const defaultUser = {
        name: "Usuário Collection E2E",
        email: "collection.e2e@exemplo.com",
        password: "senhaCollection@123",
    };

    const secondUser = {
        name: "Outro Usuário E2E",
        email: "outro.collection@exemplo.com",
        password: "senhaCollection@123",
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
        await prismaService.collection.deleteMany();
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

        const wsRes = await request(app.getHttpServer())
            .post("/api/workspaces")
            .set("Cookie", [authCookie])
            .send({ name: "Workspace Coleções" })
            .expect(HttpStatus.CREATED);
        workspaceUuid = wsRes.body.data.uuid;

        const ws2Res = await request(app.getHttpServer())
            .post("/api/workspaces")
            .set("Cookie", [secondAuthCookie])
            .send({ name: "Workspace 2" })
            .expect(HttpStatus.CREATED);
        secondWorkspaceUuid = ws2Res.body.data.uuid;
    });

    beforeEach(async () => {
        await prismaService.collection.deleteMany();
    });

    afterAll(async () => {
        await prismaService.collection.deleteMany();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();
        await app.close();
    });

    describe("POST /api/workspaces/:workspaceUuid/collections", () => {
        it("deve criar uma coleção com sucesso", async () => {
            const payload: CreateCollectionRequestDto = {
                name: "Minha Coleção",
                description: "Descrição da coleção",
            };

            const response = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.message).toBe("Coleção criada com sucesso.");
            expect(response.body.data).toHaveProperty("uuid");
            expect(response.body.data.name).toBe(payload.name);
            expect(response.body.data.description).toBe(payload.description);
        });

        it("deve retornar 404 ao tentar criar coleção em workspace de outro usuário", async () => {
            await request(app.getHttpServer())
                .post(`/api/workspaces/${secondWorkspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send({ name: "Coleção Inválida" })
                .expect(HttpStatus.NOT_FOUND);
        });
    });

    describe("GET /api/workspaces/:workspaceUuid/collections", () => {
        it("deve retornar coleções paginadas", async () => {
            await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send({ name: "Coleção 1" });

            const response = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections?page=1&pageSize=10`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Coleções obtidas com sucesso.");
            expect(response.body.data.data).toHaveLength(1);
        });

        it("deve retornar 404 quando não houver coleções", async () => {
            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });
    });

    describe("GET /api/workspaces/:workspaceUuid/collections/:collectionUuid", () => {
        it("deve retornar os detalhes de uma coleção", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send({ name: "Coleção Detalhes" });

            const collectionUuid = createRes.body.data.uuid;

            const response = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.data.uuid).toBe(collectionUuid);
            expect(response.body.data.name).toBe("Coleção Detalhes");
        });
    });

    describe("PATCH /api/workspaces/:workspaceUuid/collections/:collectionUuid", () => {
        it("deve atualizar uma coleção", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send({ name: "Nome Antigo" });

            const collectionUuid = createRes.body.data.uuid;

            const updatePayload: UpdateCollectionRequestDto = {
                name: "Nome Atualizado",
            };

            const response = await request(app.getHttpServer())
                .patch(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}`)
                .set("Cookie", [authCookie])
                .send(updatePayload)
                .expect(HttpStatus.OK);

            expect(response.body.data.name).toBe("Nome Atualizado");
        });
    });

    describe("DELETE /api/workspaces/:workspaceUuid/collections/:collectionUuid", () => {
        it("deve remover uma coleção", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections`)
                .set("Cookie", [authCookie])
                .send({ name: "Coleção Deletar" });

            const collectionUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .delete(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });
    });
});
