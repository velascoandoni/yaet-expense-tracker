import { Hono } from "hono";
import { login, register } from "../dataLayer/usersORM";
import { defaultHandler } from "./defaultHandlers";
import { zValidator } from "@hono/zod-validator";
import { loginSchema, registerSchema } from "../../types/users";

export const usersRouter = new Hono()
  .post("/register", zValidator("json", registerSchema), async c => {
    const { username, password } = c.req.valid("json")
    return defaultHandler(c, () => register(username, password))
  })
  .post("/login", zValidator("json", loginSchema), async c => {
    const { username, password } = c.req.valid("json")
    return defaultHandler(c, () => login(username, password))
  })


