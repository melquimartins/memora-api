import { Module } from "@nestjs/common";
import { QuestionModule } from "../question/question.module";
import { AnswerController } from "./answer.controller";
import { AnswerMapper } from "./answer.mapper";
import { AnswerRepository, PrismaAnswerRepository } from "./answer.repository";
import { AnswerService } from "./answer.service";

@Module({
    imports: [QuestionModule],
    controllers: [AnswerController],
    providers: [
        AnswerService,
        AnswerMapper,
        {
            provide: AnswerRepository,
            useClass: PrismaAnswerRepository,
        },
    ],
    exports: [AnswerRepository],
})
export class AnswerModule {}
