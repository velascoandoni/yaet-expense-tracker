
import { db } from "./db/db";


import type { CreateExpenseType, ExpenseType, UpdateExpenseType } from "../../types/types";
import { types } from "./db/schema/types";
import { eq } from "drizzle-orm";
import { IllegalOperationError } from "./models/Errors/IllegalOperationError";



export async function getTypes(): Promise<ExpenseType[]> {

    return await db.select().from(types)
}


export async function addType(type: CreateExpenseType): Promise<ExpenseType> {

    return (await db.insert(types).values(type).returning())[0]
}

export async function updateType(type: UpdateExpenseType): Promise<ExpenseType> {

    return (await db.update(types).set(type).where(eq(types.type_id,type.type_id)).returning())[0]
}

export async function deleteType(type_id:ExpenseType["type_id"]): Promise<ExpenseType> {
    try{
     return (await db.delete(types).where(eq(types.type_id,type_id)).returning())[0]

    } catch (e){
        console.log(e)
        throw new IllegalOperationError({message:"Type is linked to one or more expenses"})
    }
}