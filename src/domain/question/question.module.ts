import { Module } from "@nestjs/common";
import { QuestionController } from "./question.controller";
import { QuestionService } from "./question.service";
import { PrismaQuestionRepository, QuestionRepository } from "./question.repository";
import { CollectionModule } from "../collection/collection.module";
import { QuestionMapper } from "./question.mapper";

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
})
export class QuestionModule {}
