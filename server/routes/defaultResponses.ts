import type { Context } from "hono";
import type { BlankEnv } from "hono/types";
import type { ForbiddenOperationError } from "../dataLayer/models/Errors/ForbiddenOperationError";
import type { IllegalArgumentsError } from "../dataLayer/models/Errors/IllegalArgumentsError";
import type { IllegalOperationError } from "../dataLayer/models/Errors/IllegalOperationError";
export type ContextType=Context<BlankEnv>
export function notImplemented(c:ContextType){
    return c.text("501 Not Implemented",501)
}
export function internalServerError(c:ContextType){
    return c.text("500 Internal Server Error",500)
}
export function badRequest(c:ContextType,e:IllegalArgumentsError){
    return c.text(`400 Bad request: ${e.argument}`,400);
}

export function conflict(c:ContextType,e:IllegalOperationError){
    return c.text(`409 Conflict: ${e.message}`,400);
}

export function forbidden(c:ContextType,e:ForbiddenOperationError){
    return c.text(`403 Forbidden: ${e.argument}`,403);
}