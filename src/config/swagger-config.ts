import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function swaggerConfig(app: INestApplication) {
    const config = new DocumentBuilder()
        .setTitle("Auth API")
        .setDescription("Documentação da API de autenticação")
        .addTag("Autenticação", "Operações relacionadas à autenticação.")
        .addTag("Usuários", "Operações relacionadas a contas de usuários.")
        .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup("api/docs", app, document);
}
