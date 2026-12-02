import { Card } from "antd";
import Title from "antd/es/typography/Title";
import type { CSSProperties, PropsWithChildren, ReactNode } from "react";
import '../../css/CustomCard.css';
import { classNameMerger } from "../../utils/CSS_CONSTS";
type CustomCardProps={
    title?: string|ReactNode,
    style? : CSSProperties,
    bodyStyle? : CSSProperties,
    noPadding?: Boolean,
    className?: string,
    fontSize?: string
} & PropsWithChildren
export default function CustomCard({
    title,
    children,
    style,
    bodyStyle,
    noPadding,
    className,
    fontSize="40px"
}:CustomCardProps){
    
    return <Card className={classNameMerger("customCard",className,noPadding?"noPadding":"")} style={style} styles={{body:{...bodyStyle},}} >
        {title?<Title style={{fontSize:fontSize,padding:noPadding?"20px":undefined,margin:"0 0 10px",color:"white"}}>{title}</Title>:""}
        {children}
    </Card>
}