import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import { QuestionType } from "generated/prisma/client";
import request from "supertest";
import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { CreateAnswerRequestDto } from "../dto/create-answer-request.dto";

describe("AnswerController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;
    let authCookie: string;
    let workspaceUuid: string;
    let collectionUuid: string;
    let questionUuid: string;

    const defaultUser = {
        name: "Usuário Answer E2E",
        email: "answer.e2e@exemplo.com",
        password: "senhaAnswer@123",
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
        await prismaService.answer.deleteMany();
        await prismaService.question.deleteMany();
        await prismaService.collection.deleteMany();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();

        const signUpRes = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(defaultUser)
            .expect(HttpStatus.CREATED);
        const cookies = signUpRes.headers["set-cookie"];
        authCookie = Array.isArray(cookies) ? cookies[0] : cookies;

        const wsRes = await request(app.getHttpServer())
            .post("/api/workspaces")
            .set("Cookie", [authCookie])
            .send({ name: "Workspace Answers" })
            .expect(HttpStatus.CREATED);
        workspaceUuid = wsRes.body.data.uuid;

        const colRes = await request(app.getHttpServer())
            .post(`/api/workspaces/${workspaceUuid}/collections`)
            .set("Cookie", [authCookie])
            .send({ name: "Coleção Answers" })
            .expect(HttpStatus.CREATED);
        collectionUuid = colRes.body.data.uuid;

        const qRes = await request(app.getHttpServer())
            .post(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions`)
            .set("Cookie", [authCookie])
            .send({
                title: "Pergunta Answers",
                type: QuestionType.TRUE_FALSE,
                alternatives: [
                    { text: "Alternativa Verdadeira", isCorrect: true },
                    { text: "Alternativa Falsa", isCorrect: false },
                ],
            })
            .expect(HttpStatus.CREATED);
        questionUuid = qRes.body.data.uuid;
    });

    beforeEach(async () => {
        await prismaService.answer.deleteMany();
    });

    afterAll(async () => {
        await prismaService.answer.deleteMany();
        await prismaService.alternative.deleteMany();
        await prismaService.question.deleteMany();
        await prismaService.collection.deleteMany();
        await prismaService.workspace.deleteMany();
        await prismaService.user.deleteMany();
        await app.close();
    });

    describe("POST /api/workspaces/:wsUuid/collections/:colUuid/questions/:qUuid/answers", () => {
        it("deve criar uma resposta vinculada à alternativa com sucesso", async () => {
            const questionRes = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            const alternative = questionRes.body.data.alternatives[0];

            const payload: CreateAnswerRequestDto = {
                alternativeUuids: [alternative.uuid],
            };

            const response = await request(app.getHttpServer())
                .post(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers`,
                )
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.body.message).toBe("Resposta criada com sucesso.");
            expect(response.body.data).toHaveProperty("uuid");
            expect(response.body.data.alternativeUuids).toEqual([alternative.uuid]);
            expect(response.body.data.isCorrect).toBe(true);
        });
    });

    describe("GET /api/workspaces/:wsUuid/collections/:colUuid/questions/:qUuid/answers", () => {
        it("deve retornar respostas paginadas", async () => {
            const questionRes = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            const alternative = questionRes.body.data.alternatives[0];

            await request(app.getHttpServer())
                .post(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers`,
                )
                .set("Cookie", [authCookie])
                .send({ alternativeUuids: [alternative.uuid] });

            const response = await request(app.getHttpServer())
                .get(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers?page=1&pageSize=10`,
                )
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toBe("Respostas obtidas com sucesso.");
            expect(response.body.data.data).toHaveLength(1);
        });
    });

    describe("GET /api/workspaces/:wsUuid/collections/:colUuid/questions/:qUuid/answers/:answerUuid", () => {
        it("deve retornar detalhes de uma resposta", async () => {
            const questionRes = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            const alternative = questionRes.body.data.alternatives[0];

            const createRes = await request(app.getHttpServer())
                .post(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers`,
                )
                .set("Cookie", [authCookie])
                .send({ alternativeUuids: [alternative.uuid] });

            const answerUuid = createRes.body.data.uuid;

            const response = await request(app.getHttpServer())
                .get(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers/${answerUuid}`,
                )
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.data.uuid).toBe(answerUuid);
            expect(response.body.data.alternativeUuids).toEqual([alternative.uuid]);
        });
    });

    describe("DELETE /api/workspaces/:wsUuid/collections/:colUuid/questions/:qUuid/answers/:answerUuid", () => {
        it("deve remover uma resposta", async () => {
            const questionRes = await request(app.getHttpServer())
                .get(`/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            const alternative = questionRes.body.data.alternatives[0];

            const createRes = await request(app.getHttpServer())
                .post(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers`,
                )
                .set("Cookie", [authCookie])
                .send({ alternativeUuids: [alternative.uuid] });

            const answerUuid = createRes.body.data.uuid;

            await request(app.getHttpServer())
                .delete(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers/${answerUuid}`,
                )
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            await request(app.getHttpServer())
                .get(
                    `/api/workspaces/${workspaceUuid}/collections/${collectionUuid}/questions/${questionUuid}/answers/${answerUuid}`,
                )
                .set("Cookie", [authCookie])
                .expect(HttpStatus.NOT_FOUND);
        });
    });
});
