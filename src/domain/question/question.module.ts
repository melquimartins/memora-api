import { Module } from "@nestjs/common";
import { CollectionModule } from "../collection/collection.module";
import { QuestionController } from "./question.controller";
import { QuestionMapper } from "./question.mapper";
import { PrismaQuestionRepository, QuestionRepository } from "./question.repository";
import { QuestionService } from "./question.service";

@Module({
    imports: [CollectionModule],
    controllers: [QuestionController],
    providers: [
        QuestionService,
        QuestionMapper,
        {
            provide: QuestionRepository,
            useClass: PrismaQuestionRepository,
        },
    ],
    exports: [QuestionRepository],
})
export class QuestionModule {}
