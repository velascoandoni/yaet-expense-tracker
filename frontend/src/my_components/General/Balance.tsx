import { Typography } from "antd"
type BalanceType={
    amount:number|undefined
}
export default function Balance({
    amount,
}:BalanceType){
    const {Text}=Typography
    if (!amount) amount=0
    return <Text strong style={{color:amount==0?"gray":amount>0?"green":"red",fontSize:"40px"}} >
        {amount}€
    </Text>
}