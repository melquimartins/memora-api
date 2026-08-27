import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";

export function swaggerConfig(app: INestApplication) {
    const config = new DocumentBuilder()
        .setTitle("Memora API")
        .setDescription(
            "Está API RESTful faz parte do projeto **Memora**, um sistema de gerenciamento de estudo através de desafios.",
        )
        .addTag("Autenticação", "Operações relacionadas à autenticação.")
        .addTag("Usuários", "Operações relacionadas a contas de usuários.")
        .addTag("Área de Trabalho", "Operações relacionadas à gestão de áreas de trabalho.")
        .addTag("Coleção", "Operações relacionadas à gestão de coleções.")
        .addTag("Questão", "Operações relacionadas à gestão de questões.")
        .addTag("Resposta", "Operações relacionadas à gestão de respostas.")
        .build();

    const document = SwaggerModule.createDocument(app, config);

    SwaggerModule.setup("api/docs", app, document);
}
