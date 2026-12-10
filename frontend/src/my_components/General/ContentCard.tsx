import type { ReactNode } from "react";
import CustomCard from "./CustomCard";
type ContentCardProps={
    title:string|ReactNode,
    children?:ReactNode
}
export default function ContentCard({
    title,
    children
}:ContentCardProps){


    return <CustomCard bodyStyle={{height:"100%"}} style={{height:"100%"}} children={children} className={"content-card"} title={title} noPadding={false} />
}