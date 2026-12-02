import { Bar, BarChart, CartesianGrid, Cell, LabelList, XAxis, YAxis } from "recharts";
import { groupExpensesByPayDay } from "../../utils/expenseUtils";
import type { Expense, QueryExpenses } from "../../../../types/expenses";
import type { ExpenseType } from "../../../../types/types";
import type { Dispatch, SetStateAction } from "react";
type MonthlyBanceGraphProps={
    allExpenses:Expense[],
    query:QueryExpenses,
    types:ExpenseType[],
    expenses:Expense[],
    setQuery?: Dispatch<SetStateAction<QueryExpenses | undefined>>;
    
}
export default function MonthlyBanceGraph({
    allExpenses,
    setQuery,
    query,
    types,
    expenses,
}:MonthlyBanceGraphProps) {




    let graphData=groupExpensesByPayDay(expenses)
    return <><BarChart data={graphData} width={1200} height={1000}>
    <CartesianGrid vertical={false} strokeDasharray="3 3" />
    <XAxis
        dataKey="month"
        tick={{ fill: '#666', fontSize: 12 }}
        axisLine={false}
        tickLine={false} />
    <YAxis
        tick={{ fill: '#666', fontSize: 12 }}
        axisLine={false}
        tickLine={false}
        domain={[-1000, 3000]}  // Fixed domain to show reasonable range
        // Optional: Format Y-axis labels with dollar sign
        tickFormatter={(value) => `${value.toFixed(0)}€`} />
    <Bar dataKey="total">
        <LabelList
            dataKey="total"
            position="top"
            formatter={(value) => value === null ? 'N/A' : `${value}€`}
            fill="#333"
            fontSize={12} />
        {/* Removed emoji LabelList since data doesn't have emoji field */}
        {graphData.map((item, index) => (
            <Cell
                key={`${item.month}-${index}`}
                fill={Number(item.total)>0?"green":"red"} />
        ))}
    </Bar>
</BarChart></>
}
