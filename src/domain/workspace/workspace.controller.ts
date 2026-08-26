import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
    Query,
    UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "@/security/jwt-auth.guard";
import { CurrentUser } from "@/shared/decorators/current-user.decorator";
import { PaginationMeta, PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { ResponseEnvelopeDto } from "@/shared/dto/response-envelope.dto";
import { CreateWorkspaceRequestDto } from "./dto/create-workspace-request.dto";
import { UpdateWorkspaceRequestDto } from "./dto/update-workspace-request.dto";
import { WorkspaceResponseDto } from "./dto/workspace-response.dto";
import { WorkspaceMapper } from "./workspace.mapper";
import { WorkspaceService } from "./workspace.service";

@Controller("workspaces")
export class WorkspaceController {
    constructor(
        private readonly service: WorkspaceService,
        private readonly mapper: WorkspaceMapper,
    ) {}

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @UseGuards(JwtAuthGuard)
    async createWorkspace(
        @CurrentUser("id") userId: number,
        @Body() request: CreateWorkspaceRequestDto,
    ): Promise<ResponseEnvelopeDto<WorkspaceResponseDto>> {
        const workspace = await this.service.createWorkspace(userId, request);
        const response = this.mapper.toResponse(workspace);

        return new ResponseEnvelopeDto("Área de trabalho criada com sucesso.", response);
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getAllWorkspaces(
        @CurrentUser("id") userId: number,
        @Query() pagination: PaginationQueryDto,
    ): Promise<ResponseEnvelopeDto<{ data: WorkspaceResponseDto[]; meta: PaginationMeta }>> {
        const { data, meta } = await this.service.getAllWorkspaces(userId, pagination);
        const workspaces = this.mapper.toResponseList(data);

        return new ResponseEnvelopeDto("Áreas de trabalho obtidas com sucesso.", {
            data: workspaces,
            meta,
        });
    }

    @Get(":uuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async getWorkspace(
        @CurrentUser("id") userId: number,
        @Param("uuid") uuid: string,
    ): Promise<ResponseEnvelopeDto<WorkspaceResponseDto>> {
        const workspace = await this.service.getWorkspace(userId, uuid);
        const response = this.mapper.toResponse(workspace);

        return new ResponseEnvelopeDto("Área de trabalho obtida com sucesso.", response);
    }

    @Patch(":uuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async updateWorkspace(
        @CurrentUser("id") userId: number,
        @Param("uuid") uuid: string,
        @Body() request: UpdateWorkspaceRequestDto,
    ): Promise<ResponseEnvelopeDto<WorkspaceResponseDto>> {
        const workspace = await this.service.updateWorkspace(userId, uuid, request);
        const response = this.mapper.toResponse(workspace);

        return new ResponseEnvelopeDto("Área de trabalho atualizada com sucesso.", response);
    }

    @Delete(":uuid")
    @HttpCode(HttpStatus.OK)
    @UseGuards(JwtAuthGuard)
    async deleteWorkspace(
        @CurrentUser("id") userId: number,
        @Param("uuid") uuid: string,
    ): Promise<ResponseEnvelopeDto<void>> {
        await this.service.deleteWorkspace(userId, uuid);

        return new ResponseEnvelopeDto("Área de trabalho removida com sucesso.");
    }
}
