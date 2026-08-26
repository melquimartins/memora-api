import { Module } from "@nestjs/common";
import { WorkspaceController } from "./workspace.controller";
import { WorkspaceMapper } from "./workspace.mapper";
import { PrismaWorkspaceRepository, WorkspaceRepository } from "./workspace.repository";
import { WorkspaceService } from "./workspace.service";

@Module({
    controllers: [WorkspaceController],
    providers: [
        WorkspaceService,
        WorkspaceMapper,
        {
            provide: WorkspaceRepository,
            useClass: PrismaWorkspaceRepository,
        },
    ],
    exports: [WorkspaceRepository],
})
export class WorkspaceModule {}
