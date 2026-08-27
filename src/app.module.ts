import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PassportModule } from "@nestjs/passport";

import { EnvModule } from "@/config/env/env.module";
import { envSchema } from "@/config/env/env-schema";
import { PrismaModule } from "@/db/prisma.module";
import { AuthModule } from "@/domain/auth/auth.module";
import { UserModule } from "@/domain/user/user.module";
import { JwtStrategy } from "@/security/jwt-strategy";
import { AnswerModule } from "./domain/answer/answer.module";
import { CollectionModule } from "./domain/collection/collection.module";
import { QuestionModule } from "./domain/question/question.module";
import { WorkspaceModule } from "./domain/workspace/workspace.module";

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
            envFilePath: process.env.NODE_ENV === "test" ? [".env.test.local", ".env"] : [".env"],
            validationSchema: envSchema,
        }),
        EnvModule,
        PrismaModule,
        UserModule,
        AuthModule,
        WorkspaceModule,
        CollectionModule,
        QuestionModule,
        AnswerModule,
        PassportModule,
    ],
    providers: [JwtStrategy],
})
export class AppModule {}
