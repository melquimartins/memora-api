import { HttpStatus, INestApplication, ValidationPipe } from "@nestjs/common";
import { Test, TestingModule } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";

import { AppModule } from "@/app.module";
import { PrismaService } from "@/db/prisma.service";
import { SignUpRequestDto } from "@/domain/auth/dto/sign-up-request.dto";
import { DeleteUserRequestDto } from "../dto/delete-user-request.dto";
import { UpdateEmailRequestDto } from "../dto/update-email-request.dto";
import { UpdatePasswordRequestDto } from "../dto/update-password-request.dto";
import { UpdateUserRequestDto } from "../dto/update-user-request.dto";

describe("UserController (E2E)", () => {
    let app: INestApplication;
    let prismaService: PrismaService;
    let authCookie: string;

    const initialUser: SignUpRequestDto = {
        name: "Usuário Exemplo",
        email: "usuario.user.e2e@exemplo.com",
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

        const signUpResponse = await request(app.getHttpServer())
            .post("/api/auth/sign-up")
            .send(initialUser)
            .expect(HttpStatus.CREATED);

        const cookies = signUpResponse.headers["set-cookie"];
        if (cookies && cookies.length > 0) {
            authCookie = cookies[0];
        }
    });

    afterAll(async () => {
        await app.close();
    });

    describe("GET /api/users/me", () => {
        it("deve retornar os dados do perfil do usuário autenticado", async () => {
            const response = await request(app.getHttpServer())
                .get("/api/users/me")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("Perfil obtido com sucesso.");
            expect(response.body.data).toMatchObject({
                name: initialUser.name,
                email: initialUser.email,
            });
            expect(response.body.data).toHaveProperty("id");
            expect(response.body.data).not.toHaveProperty("password");
        });

        it("deve retornar erro 401 caso o cookie de autenticação não seja enviado", async () => {
            await request(app.getHttpServer()).get("/api/users/me").expect(HttpStatus.UNAUTHORIZED);
        });
    });

    describe("PATCH /api/users/me", () => {
        it("deve atualizar o nome do usuário autenticado após validar a senha", async () => {
            const payload: UpdateUserRequestDto = {
                name: "Novo Nome de Exemplo",
                password: initialUser.password,
            };

            const response = await request(app.getHttpServer())
                .patch("/api/users/me")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("Perfil atualizado com sucesso.");
            expect(response.body.data.name).toEqual("Novo Nome de Exemplo");
        });

        it("deve retornar erro 401 se a senha de confirmação estiver incorreta", async () => {
            const payload: UpdateUserRequestDto = {
                name: "Outro Nome",
                password: "SenhaIncorreta@123",
            };

            await request(app.getHttpServer())
                .patch("/api/users/me")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.UNAUTHORIZED);
        });
    });

    describe("POST /api/users/email e PATCH /api/users/email/confirm/:token", () => {
        let emailConfirmToken: string;
        const newEmail = "novo.email@exemplo.com";

        it("deve gerar link de confirmação para alteração de e-mail", async () => {
            const payload: UpdateEmailRequestDto = {
                newEmail,
                password: initialUser.password,
            };

            const response = await request(app.getHttpServer())
                .post("/api/users/email")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.ACCEPTED);

            expect(response.body.message).toEqual("Instruções de confirmação enviadas para o e-mail informado.");
            expect(response.body.data).toHaveProperty("link");

            const link: string = response.body.data.link;
            emailConfirmToken = link.split("/")[link.split("/").length - 1];
        });

        it("deve confirmar e atualizar o e-mail com sucesso usando token válido", async () => {
            const response = await request(app.getHttpServer())
                .patch(`/api/users/email/confirm/${emailConfirmToken}`)
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("E-mail alterado com sucesso.");

            const profileResponse = await request(app.getHttpServer())
                .get("/api/users/me")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.OK);

            expect(profileResponse.body.data.email).toEqual(newEmail);
        });
    });

    describe("PATCH /api/users/password", () => {
        it("deve alterar a senha do usuário autenticado", async () => {
            const payload: UpdatePasswordRequestDto = {
                currentPassword: initialUser.password,
                newPassword: "NovaSenhaForte@123",
            };

            const response = await request(app.getHttpServer())
                .patch("/api/users/password")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("Senha alterada com sucesso.");
        });

        it("deve retornar erro 400 se a nova senha for igual à senha atual", async () => {
            const payload: UpdatePasswordRequestDto = {
                currentPassword: "NovaSenhaForte@123",
                newPassword: "NovaSenhaForte@123",
            };

            await request(app.getHttpServer())
                .patch("/api/users/password")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.BAD_REQUEST);
        });
    });

    describe("DELETE /api/users/me", () => {
        it("deve excluir a conta do usuário autenticado e limpar o cookie", async () => {
            const payload: DeleteUserRequestDto = {
                password: "NovaSenhaForte@123",
            };

            const response = await request(app.getHttpServer())
                .delete("/api/users/me")
                .set("Cookie", [authCookie])
                .send(payload)
                .expect(HttpStatus.OK);

            expect(response.body.message).toEqual("Conta excluída com sucesso.");
        });

        it("deve retornar 401 ao tentar acessar perfil após exclusão", async () => {
            await request(app.getHttpServer())
                .get("/api/users/me")
                .set("Cookie", [authCookie])
                .expect(HttpStatus.UNAUTHORIZED);
        });
    });
});
