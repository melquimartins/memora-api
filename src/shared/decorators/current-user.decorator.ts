import { createParamDecorator, type ExecutionContext } from "@nestjs/common";

export const CurrentUser = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (!user && user !== 0) {
        return null;
    }

    if (data && typeof user === "object") {
        return user[data as keyof typeof user];
    }

    return user;
});
