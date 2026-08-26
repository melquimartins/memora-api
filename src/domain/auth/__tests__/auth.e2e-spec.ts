import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";

import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { SignInRequestDto } from "../dto/sign-in-request.dto";
import { SignUpRequestDto } from "../dto/sign-up-request.dto";

describe("AuthController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;

    const testUser = {
        name: "Usuário Exemplo",
        email: "usuario.auth.e2e@exemplo.com",
        password: "SenhaSegura@123",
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
        await prismaService.user.deleteMany();
    });

    afterAll(async () => {
        await app.close();
    });

    describe("POST /api/auth/sign-up", () => {
        const payload: SignUpRequestDto = {
            name: testUser.name,
            email: testUser.email,
            password: testUser.password,
        };

        it("deve criar um novo usuário e anexar o cookie de autenticação access_token na resposta", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/sign-up")
                .send(payload)
                .expect(HttpStatus.CREATED);

            expect(response.headers["set-cookie"]).toEqual(
                expect.arrayContaining([expect.stringContaining("access_token")]),
            );
            expect(response.body.message).toEqual("Conta criada com sucesso.");
        });

        it("deve retornar erro ao tentar criar conta com e-mail já cadastrado", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/sign-up")
                .send(payload)
                .expect(HttpStatus.CONFLICT);

            expect(response.body.message).toEqual("E-mail já cadastrado.");
        });
    });

    describe("POST /api/auth/sign-in", () => {
        it("deve autenticar o usuário e anexar o cookie de autenticação access_token na resposta", async () => {
            const payload: SignInRequestDto = {
                email: testUser.email,
                password: testUser.password,
            };

            const response = await request(app.getHttpServer())
                .post("/api/auth/sign-in")
                .send(payload)
                .expect(HttpStatus.OK);

            expect(response.headers["set-cookie"]).toEqual(
                expect.arrayContaining([expect.stringContaining("access_token")]),
            );
            expect(response.body.message).toEqual("Autenticação realizada com sucesso.");
        });

        it("deve retornar erro ao tentar autenticar com email errado", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/sign-in")
                .send({ email: "inexistente@exemplo.com", password: testUser.password })
                .expect(HttpStatus.UNAUTHORIZED);

            expect(response.body.message).toEqual("Credenciais inválidas.");
        });

        it("deve retornar erro ao tentar autenticar com senha errada", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/sign-in")
                .send({ email: testUser.email, password: "SenhaIncorreta@123" })
                .expect(HttpStatus.UNAUTHORIZED);

            expect(response.body.message).toEqual("Credenciais inválidas.");
        });
    });

    describe("POST /api/auth/password/forgot e PATCH /api/auth/password/reset/:token", () => {
        let confirmationToken: string;

        it("deve retornar mensagem genérica ao solicitar recuperação de senha", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/password/forgot")
                .send({ email: testUser.email })
                .expect(HttpStatus.ACCEPTED);

            expect(response.body.message).toEqual("Se o e-mail estiver cadastrado, as instruções serão enviadas.");
            expect(response.body.data).toHaveProperty("link");

            const link: string = response.body.data.link;
            confirmationToken = link.split("/")[link.split("/").length - 1];
        });

        it("deve retornar mensagem genérica ao solicitar recuperação de senha com email inexistente", async () => {
            const response = await request(app.getHttpServer())
                .post("/api/auth/password/forgot")
                .send({ email: "inexistente@exemplo.com" })
                .expect(HttpStatus.ACCEPTED);

            expect(response.body.message).toEqual("Se o e-mail estiver cadastrado, as instruções serão enviadas.");
        });

        it("deve redefinir a senha do usuário utilizando um token de recuperação válido", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/auth/password/reset/${confirmationToken}`)
                .send({ password: "NovaSenhaSegura@123" })
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("Senha redefinida com sucesso.");

            await request(app.getHttpServer())
                .post("/api/auth/sign-in")
                .send({ email: testUser.email, password: "NovaSenhaSegura@123" })
                .expect(HttpStatus.OK);
        });

        it("deve retornar erro 401 ao passar um token inválido", async () => {
            const response = await request(app.getHttpServer())
                .patch("/api/auth/password/reset/token_invalido")
                .send({ password: "NovaSenhaSegura@123" })
                .expect(HttpStatus.UNAUTHORIZED);

            expect(response.body.message).toEqual("Token inválido ou expirado.");
        });
    });
});
