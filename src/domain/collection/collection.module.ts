import { Module } from "@nestjs/common";
import { WorkspaceModule } from "../workspace/workspace.module";
import { CollectionController } from "./collection.controller";
import { CollectionMapper } from "./collection.mapper";
import { CollectionRepository, PrismaCollectionRepository } from "./collection.repository";
import { CollectionService } from "./collection.service";

@Module({
    imports: [WorkspaceModule],
    controllers: [CollectionController],
    providers: [
        CollectionService,
        CollectionMapper,
        {
            provide: CollectionRepository,
            useClass: PrismaCollectionRepository,
        },
    ],
    exports: [CollectionRepository],
})
export class CollectionModule {}
