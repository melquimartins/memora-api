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
import {
    ApiCreatedResponse,
    ApiNotFoundResponse,
    ApiOkResponse,
    ApiOperation,
    ApiTags,
    ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "@/security/jwt-auth.guard";
import { CurrentUser } from "@/shared/decorators/current-user.decorator";
import { PaginationMeta, PaginationQueryDto } from "@/shared/dto/pagination-query.dto";
import { ResponseEnvelopeDto } from "@/shared/dto/response-envelope.dto";
import { CreateWorkspaceRequestDto } from "./dto/create-workspace-request.dto";
import { UpdateWorkspaceRequestDto } from "./dto/update-workspace-request.dto";
import { WorkspaceResponseDto } from "./dto/workspace-response.dto";
import { WorkspaceMapper } from "./workspace.mapper";
import { WorkspaceService } from "./workspace.service";

@ApiTags("Área de Trabalho")
@Controller("workspaces")
export class WorkspaceController {
    constructor(
        private readonly service: WorkspaceService,
        private readonly mapper: WorkspaceMapper,
    ) {}

    @ApiOperation({
        summary: "Criar área de trabalho",
        description: "Cria uma nova área de trabalho para o usuário autenticado.",
    })
    @ApiCreatedResponse({
        description: "Área de trabalho criada com sucesso.",
        type: ResponseEnvelopeDto<WorkspaceResponseDto>,
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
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

    @ApiOperation({
        summary: "Obter todas as áreas de trabalho",
        description: "Retorna todas as áreas de trabalho do usuário autenticado.",
    })
    @ApiOkResponse({
        description: "Áreas de trabalho obtidas com sucesso.",
        type: ResponseEnvelopeDto<{ data: WorkspaceResponseDto[]; meta: PaginationMeta }>,
    })
    @ApiNotFoundResponse({
        description: "Nenhuma área de trabalho encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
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

    @ApiOperation({
        summary: "Obter área de trabalho",
        description: "Retorna os dados da área de trabalho do usuário autenticado.",
    })
    @ApiOkResponse({
        description: "Área de trabalho obtida com sucesso.",
        type: ResponseEnvelopeDto<WorkspaceResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Área de trabalho não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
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

    @ApiOperation({
        summary: "Atualizar área de trabalho",
        description: "Atualiza os dados da área de trabalho do usuário autenticado.",
    })
    @ApiOkResponse({
        description: "Área de trabalho atualizada com sucesso.",
        type: ResponseEnvelopeDto<WorkspaceResponseDto>,
    })
    @ApiNotFoundResponse({
        description: "Área de trabalho não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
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

    @ApiOperation({
        summary: "Remover área de trabalho",
        description: "Remove a área de trabalho do usuário autenticado.",
    })
    @ApiOkResponse({
        description: "Área de trabalho removida com sucesso.",
        type: ResponseEnvelopeDto,
    })
    @ApiNotFoundResponse({
        description: "Área de trabalho não encontrada.",
    })
    @ApiUnauthorizedResponse({
        description: "Não autorizado (cookie ausente ou inválido).",
    })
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
