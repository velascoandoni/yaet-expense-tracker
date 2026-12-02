import { Hono } from "hono";
import { login, register } from "../dataLayer/usersORM";
import { defaultHandler } from "./defaultHandlers";

export const usersRouter = new Hono()


    //////////////LEAGUE
    .post("/register", async c => {
            return await defaultHandler(c,(params:unknown,body:{username:string,password:string})=>register(body.username,body.password))
        }) 
    .post("/login", async c => {
        return await defaultHandler(c,(params:unknown,body:{username:string,password:string})=>login(body.username,body.password))
    })


