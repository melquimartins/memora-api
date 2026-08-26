import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import type { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";

import { EnvService } from "@/config/env/env-service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(readonly envService: EnvService) {
        super({
            jwtFromRequest: ExtractJwt.fromExtractors([
                (request: Request) => {
                    return request?.cookies?.access_token;
                },
            ]),
            ignoreExpiration: false,
            secretOrKey: envService.getJwtSecret(),
        });
    }

    async validate(payload: { id: number }): Promise<number> {
        return payload.id;
    }
}
