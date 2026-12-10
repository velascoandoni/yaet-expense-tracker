import { isTruthy } from "./basicUtils";

export const CLASSNAMES={
    text:"text",
    clickableText:"clickable-text",
    title:"title"
}

export function classNameMerger(...classNames:(string|undefined)[]){
    if(!classNames?.length) return ""
    const cleanClassNames=classNames.filter(isTruthy)
    return cleanClassNames.join(" ")
}