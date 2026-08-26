import { Injectable } from "@nestjs/common";
import { Collection } from "generated/prisma/client";
import { CollectionResponseDto } from "./dto/collection-response.dto";

@Injectable()
export class CollectionMapper {
    toResponse(collecton: Collection): CollectionResponseDto {
        return {
            uuid: collecton.uuid,
            name: collecton.name,
            description: collecton.description,
            createdAt: collecton.createdAt,
            updatedAt: collecton.updatedAt,
        };
    }

    toResponseList(collectons: Collection[]): CollectionResponseDto[] {
        return collectons.map((collecton) => this.toResponse(collecton));
    }
}
