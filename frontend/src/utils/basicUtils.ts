import Decimal from "decimal.js";
import type { User } from "../../../types/users"


export function decimalSum<K extends string, T extends Record<K, Decimal.Value | null | undefined>>(array: T[], key: K): number {
    return array.reduce((partialSum, e) => partialSum.add(new Decimal(e[key] || 0)), new Decimal(0)).toNumber()
}


export function getUser(): User {
    return JSON.parse(localStorage.getItem("user")||"")
}



export function debounce<Args extends unknown[]>(callback: (...args: Args) => void, wait: number): (...args: Args) => void {
    let timeoutId:number|undefined = undefined;
    return (...args: Args) => {
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
            callback(...args);
        }, wait);
    };
}


export function isValidString(s:unknown){
    if(typeof s!="string") return false
    if(s.length<1) return false
    return true
}

export function isTruthy<T>(v: T | false | null | undefined): v is T {
  return Boolean(v);
}

export function isValidId(id:number|undefined|null){
    if(id===null||id===undefined) return false
    if(id<0) return false
    return true
}