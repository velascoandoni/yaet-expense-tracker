import dayjs from "dayjs"
import Decimal from "decimal.js"
import type { CreateExpense, Expense } from "../../../types/expenses"
import type { ExpenseType } from "../../../types/types"





export function isExpense(e: Expense) {
    return e.expense_id >= 0
}

export function sumExpenses(expenses: Expense[]): number {
    return expenses?.reduce((partialSum, e) => partialSum.add(new Decimal(e.amount)), new Decimal(0)).toNumber()
}

export function isSameExpense(exp1:Expense|CreateExpense,exp2:Expense|CreateExpense){
    if (!("expense_id" in exp1) || !("expense_id" in exp2)) return false
    return exp1.expense_id===exp2.expense_id

}



export function groupExpensesByType(expenses: Expense[], types: ExpenseType[] | undefined) {
    const sumByType: Record<number,Decimal> = {}
    expenses?.forEach(e => {
        let { type_id } = e
        const { amount } = e
        if(type_id == null || type_id == undefined) type_id=-1
        let currentSumCount = sumByType[type_id]
        if (!currentSumCount) currentSumCount = new Decimal(0)
        sumByType[type_id] = currentSumCount.add(new Decimal(amount))
    })
    const typesAndEmptyType = [...types || [], { type_id: -1, name: "NO TYPE",color:"white",text_color:"black",emoji:"?" }]
    const groupedExpenses=typesAndEmptyType?.map(t => { 
        return { 
            ...t, 
            total: Number(sumByType[t.type_id]?.toString()) 
        }
    })
    groupedExpenses.sort((a, b) => a.total - b.total)
    return groupedExpenses
}

export function groupExpensesByPayDay(expenses: Expense[]) {
    const payDays = getPayDays(expenses)
    const sumByMonth: Record<string, Decimal> = {}
    expenses?.filter(e => e.type_id != 13).forEach((e: Expense) => {
        const { date, amount } = e
        const payDay = payDays?.find(payDay => dayjs(payDay.date).isAfter(dayjs(date)))
        const payDayIndex = (payDay ? dayjs(payDay?.date, "YYYY-MM-DD") : dayjs()).format("MMM YYYY")
        let currentSumCount = sumByMonth[payDayIndex]
        if (!currentSumCount) currentSumCount = new Decimal(0)
        sumByMonth[payDayIndex] = currentSumCount.add(new Decimal(amount))
    })
    console.log(Object.entries(sumByMonth))
    return Object.entries(sumByMonth).map(([month, total]) => ({
        month,
        total: total.toString(),

    }));
}

export function isSaving(e: Expense) {
    return e.type_id == 13 || e.name?.includes("AHORRO")
}

export function isPayDay(e: Expense) {
    return e.type_id == 10
}

export function getPayDays(expenses: Expense[]) {
    return expenses?.filter(isPayDay)
}

export function getPayDayIntervals(payDays: Expense[]) {
    return [...payDays?.filter(e => isPayDay(e)).map((expense, i) => {
        const nextExpense = payDays?.filter(e => isPayDay(e))?.[i + 1]
        const endDate = nextExpense?.date ? dayjs(nextExpense?.date).subtract(1, "day").format("YYYY-MM-DD") : undefined
        return {
            startDate: expense.date,
            endDate: endDate
        }
    }) || []].reverse()
}


export function getExpenseBetweenDates(startDate: string|undefined, endDate: string|undefined, expenses: Expense[]|undefined) {
    return expenses?.filter(e => {
        const expenseDate = dayjs(e.date, "YYYY-MM-DD")
        const end=endDate?dayjs(endDate, "YYYY-MM-DD"):dayjs()
        const start= dayjs(startDate, "YYYY-MM-DD")
        return expenseDate.isBefore(end) && expenseDate.isAfter(start) || expenseDate.isSame(start) || expenseDate.isSame(end) 
    })||[]
}