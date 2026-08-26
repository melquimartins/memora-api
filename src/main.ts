import { BadRequestException, ValidationError, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";

import { EnvService } from "@/config/env/env-service";
import { AppModule } from "./app.module";
import { swaggerConfig } from "./config/swagger-config";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const envService = app.get(EnvService);

    app.use(cookieParser());
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            stopAtFirstError: true,
            transform: true,
            exceptionFactory: (errors: ValidationError[]) => {
                const formattedErrors = errors.reduce(
                    (acc, error) => {
                        const messages = Object.entries(error.constraints ?? {}).map(([key, message]) => {
                            if (key === "whitelistValidation") {
                                return `O campo '${error.property}' não é permitido.`;
                            }
                            return message;
                        });

                        acc[error.property] = messages;
                        return acc;
                    },
                    {} as Record<string, string[]>,
                );

                return new BadRequestException({
                    message: "Erro de validação nos dados fornecidos.",
                    errors: formattedErrors,
                });
            },
        }),
    );

    app.setGlobalPrefix("api");

    swaggerConfig(app);

    await app.listen(envService.getPort());
}
bootstrap();
