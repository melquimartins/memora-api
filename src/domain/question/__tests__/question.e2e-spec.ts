import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import { QuestionType } from "generated/prisma/client";
import request from "supertest";
import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { CreateQuestionRequestDto } from "../dto/create-question-request.dto";
import { UpdateAlternativeDto, UpdateQuestionRequestDto } from "../dto/update-question-request.dto";

describe("QuestionController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;
    let authCookie: string;
    let secondAuthCookie: string;
    let workspaceUuid: string;
    let collectionUuid: string;
    let secondWorkspaceUuid: string;
    let secondCollectionUuid: string;

    const defaultUser = {
        name: "Usuário Question E2E",
        email: "question.e2e@exemplo.com",
        password: "senhaQuestion@123",
    };

    const secondUser = {
        name: "Outro Usuário Question E2E",
        email: "outro.question@exemplo.com",
        password: "senhaQuestion@123",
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
        await prismaService.alternative.deleteMany();
        await prismaService.question.deleteMany();
        await prismaService.collection.deleteMany();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();

        // 1. Cria usuário 1 e obtém cookie
        const signUpRes = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(defaultUser)
            .expect(HttpStatus.CREATED);
        const cookies = signUpRes.headers["set-cookie"];
        authCookie = Array.isArray(cookies) ? cookies[0] : cookies;

        // 2. Cria usuário 2 e obtém cookie
        const secondSignUpRes = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(secondUser)
            .expect(HttpStatus.CREATED);
        const secondCookies = secondSignUpRes.headers["set-cookie"];
        secondAuthCookie = Array.isArray(secondCookies) ? secondCookies[0] : secondCookies;

        // 3. Cria workspace e coleção para usuário 1
        const wsRes = await request(app.getHttpServer())
            .post("/api/workspaces")
            .set("Cookie", [authCookie])
            .send({ name: "Workspace Questões" })
            .expect(HttpStatus.CREATED);
        workspaceUuid = wsRes.body.data.uuid;

        const colRes = await request(app.getHttpServer())
            .post(`/api/workspaces/${workspaceUuid}/collections`)
            .set("Cookie", [authCookie])
            .send({ name: "Coleção de Questões" })
            .expect(HttpStatus.CREATED);
        collectionUuid = colRes.body.data.uuid;

        // 4. Cria workspace e coleção para usuário 2
        const ws2Res = await request(app.getHttpServer())
            .post("/api/workspaces")
            .set("Cookie", [secondAuthCookie])
            .send({ name: "Workspace 2" })
            .expect(HttpStatus.CREATED);
        secondWorkspaceUuid = ws2Res.body.data.uuid;

        const col2Res = await request(app.getHttpServer())
            .post(`/api/workspaces/${secondWorkspaceUuid}/collections`)
            .set("Cookie", [secondAuthCookie])
            .send({ name: "Coleção 2" })
            .expect(HttpStatus.CREATED);
        secondCollectionUuid = col2Res.body.data.uuid;
    });

    beforeEach(async () => {
        await prismaService.alternative.deleteMany();
        await prismaService.question.deleteMany();
    });

    afterAll(async () => {
        await prismaService.alternative.deleteMany();
        await prismaService.question.deleteMany();
        await prismaService.collection.deleteMany();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();
        await app.close();
    });

    describe("POST /api/workspaces/:workspaceUuid/collections/:collectionUuid/questions", () => {
        it("deve criar uma questão aberta com sucesso", async () => {
            const payload: CreateQuestionRequestDto = {
                title: "O que é TypeScript?",
                type: QuestionType.OPEN,
                expectedAnswer: "É um superset tipado de JavaScript.",
            };

            const response = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.message).toBe("Questão criada com sucesso.");
            expect(response.body.data).toHaveProperty("uuid");
            expect(response.body.data.title).toBe(payload.title);
            expect(response.body.data.type).toBe(QuestionType.OPEN);
            expect(response.body.data.expectedAnswer).toBe(payload.expectedAnswer);
            expect(response.body.data.alternatives).toHaveLength(0);
        });

        it("deve criar uma questão de múltipla escolha com alternativas com sucesso", async () => {
            const payload: CreateQuestionRequestDto = {
                title: "Qual a capital da França?",
                type: QuestionType.MULTIPLE_CHOICE,
                alternatives: [
                    { text: "Paris", isCorrect: true },
                    { text: "Lyon", isCorrect: false },
                ],
            };

            const response = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.message).toBe("Questão criada com sucesso.");
            expect(response.body.data.title).toBe(payload.title);
            expect(response.body.data.alternatives).toHaveLength(2);
            expect(response.body.data.alternatives[0]).toHaveProperty("uuid");
        });

        it("deve retornar 404 ao tentar criar questão em coleção de outro usuário", async () => {
            await request(app.getHttpServer())
                .post(`/api/workspaces/${secondWorkspaceUuid}/collections/${secondCollectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Questão Não Autorizada",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta",
                })
                .expect(HttpStatus.NOT_FOUND);
        });

        it("deve retornar 400 ao tentar criar questão fechada sem alternativas", async () => {
            await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Múltipla escolha sem alternativas",
                    type: QuestionType.MULTIPLE_CHOICE,
                })
                .expect(HttpStatus.BAD_REQUEST);
        });
    });

    describe("GET /api/workspaces/:workspaceUuid/collections/:collectionUuid/questions", () => {
        it("deve retornar questões paginadas", async () => {
            await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Questão 1",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta 1",
                });

            const response = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions?page=1&pageSize=10`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Questões obtidas com sucesso.");
            expect(response.body.data.data).toHaveLength(1);
        });

        it("deve retornar 404 quando não houver questões na coleção", async () => {
            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });
    });

    describe("GET /api/workspaces/:workspaceUuid/collections/:collectionUuid/questions/:questionUuid", () => {
        it("deve retornar os detalhes de uma questão", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Questão Detalhes",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta Detalhes",
                });

            const questionUuid = createRes.body.data.uuid;

            const response = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.data.uuid).toBe(questionUuid);
            expect(response.body.data.title).toBe("Questão Detalhes");
        });
    });

    describe("PATCH /api/workspaces/:workspaceUuid/collections/:collectionUuid/questions/:questionUuid", () => {
        it("deve atualizar os dados e sincronizar alternativas de uma questão", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Título Antigo",
                    type: QuestionType.MULTIPLE_CHOICE,
                    alternatives: [
                        { text: "Alternativa 1", isCorrect: true },
                        { text: "Alternativa 2", isCorrect: false },
                    ],
                });

            const questionUuid = createRes.body.data.uuid;
            const existingAltUuid = createRes.body.data.alternatives[0].uuid;

            const updatePayload: UpdateQuestionRequestDto = {
                title: "Título Atualizado",
                alternatives: [
                    { uuid: existingAltUuid, text: "Alternativa 1 Editada", isCorrect: true },
                    { text: "Alternativa Nova Criada", isCorrect: false },
                ],
            };

            const response = await request(app.getHttpServer())
                .patch(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .send(updatePayload)
                .expect(HttpStatus.OK);

            expect(response.body.data.title).toBe("Título Atualizado");
            expect(response.body.data.alternatives).toHaveLength(2);
            expect(
                response.body.data.alternatives.find((a: UpdateAlternativeDto) => a.uuid === existingAltUuid).text,
            ).toBe("Alternativa 1 Editada");
        });
    });

    describe("DELETE /api/workspaces/:workspaceUuid/collections/:collectionUuid/questions/:questionUuid", () => {
        it("deve remover uma questão", async () => {
            const createRes = await request(app.getHttpServer())
                .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
                .set("Cookie", [authCookie])
                .send({
                    title: "Questão para Deletar",
                    type: QuestionType.OPEN,
                    expectedAnswer: "Resposta",
                });

            const questionUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .delete(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });
    });
});
