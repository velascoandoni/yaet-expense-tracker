import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { insertExpenseTypeSchema, updateExpenseTypeSchema } from "../../types/types";
import { addType, deleteType, getTypes, updateType } from "../dataLayer/expenseTypesORM";
import { defaultHandler } from "./defaultHandlers";
import { z } from "zod";





export const expenseTypesRouter = new Hono()
    //////////////EXPENSES
    .get("/", async c => {
        return await defaultHandler(c, async () => getTypes())
    })
    .post("/", zValidator("json", insertExpenseTypeSchema), async c => {
        const validatedExpenseType = await c.req.valid("json")
        return await defaultHandler(c, () => addType(validatedExpenseType))
    })
    .put("/", zValidator("json", updateExpenseTypeSchema), async c => {
        const validatedExpenseType = await c.req.valid("json")
        return await defaultHandler(c, () => updateType(validatedExpenseType))
    })
    .delete("/:type_id",zValidator("param", z.object({ type_id: z.string().transform(s => Number(s)) })), async c => {
        const params = c.req.valid("param")
        return await defaultHandler(c, () => deleteType(params.type_id))
    })
    