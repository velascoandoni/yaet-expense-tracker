import { Button, Card, Input, InputNumber, Row, Table, Tooltip } from 'antd';
import { useState } from 'react';
import { useSplitExpenseMutation } from '../redux/api/expensesApi';

import { faCalculator } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Decimal from 'decimal.js';
import type { CreateExpense, Expense } from '../../../types/expenses';
import { decimalSum } from '../utils/basicUtils';
import { isSameExpense } from '../utils/expenseUtils';

type SplitExpensePros={
    expenseToSplit:Expense,
    resetExpenseToSplit:() => void
}

type ExpenseRow=(CreateExpense) & { key: number }
export default function SplitExpense({
    expenseToSplit,
    resetExpenseToSplit,
}:SplitExpensePros) {
    const [splitExpense] = useSplitExpenseMutation()
    const [newExpenses, setNewExpenses] = useState<ExpenseRow[]>(() => [{ ...expenseToSplit, key: 0,expense_id:null }])



    const handleSave = <K extends keyof ExpenseRow,>(key: number, dataIndex: K, value: ExpenseRow[K]) => {
        const newData = [...newExpenses];
        const target = newData.find(item => item.key === key);

        if (target) {
            target[dataIndex] = value;
            setNewExpenses(newData);
        }
    };
    function calculateValue(expense:ExpenseRow) {
        const sumOfRest = decimalSum(newExpenses.filter(e => e.key != expense.key), "amount")
        return new Decimal(expenseToSplit.amount).minus(sumOfRest).toString()

    }

    function addNewExpense(){
        setNewExpenses(expenses => [...expenses, { ...expenseToSplit, key: expenses.length,expense_id:null}])
    }
    const columns = [
        {
            key: "name",
            dataIndex: "name",
            title: "GASTO",
            editable: true,
            render: (text:string, record:ExpenseRow) => {
                if (isSameExpense(record,expenseToSplit)) return text;
                return <Input
                    value={text}
                    onChange={(e) => handleSave(record.key, 'name', e.target.value)}
                    placeholder="Enter expense name"
                />
            },
        },
        {
            key: "amount",
            dataIndex: "amount",
            title: "Amount",
            editable: true,
            render: (text:string, record:ExpenseRow) => {
                if (isSameExpense(record,expenseToSplit)) return text;

                return <InputNumber
                    value={text}
                    onChange={(value) => handleSave(record.key, 'amount', value as ExpenseRow['amount'])}
                    placeholder="Enter amount"
                    addonAfter={<FontAwesomeIcon style={{ zIndex: "99", cursor: "pointer" }} onClick={() => handleSave(record.key, 'amount', calculateValue(record))} icon={faCalculator} />}
                    style={{ width: '100%' }}
                />
            },
        },
        {
            key: "date",
            dataIndex: "date",
            title: "Date",
            editable: true,
            render: (text:string, record:ExpenseRow) => {
                if (isSameExpense(record,expenseToSplit)) return text;

                return <Input
                    type="date"
                    value={text}
                    onChange={(e) => handleSave(record.key, 'date', e.target.value)}
                />
            },
        },
    ];

    function splitExpenseDiabled() {
        if (total != Number(expenseToSplit.amount)) return `${total} != ${expenseToSplit.amount}`
        return undefined
    }
    async function split(){
        await splitExpense({ newExpenses: newExpenses.map(e => ({ ...e, amount: e.amount + "" })), expenseToSplit })
        resetExpenseToSplit()
    }
    const total = decimalSum(newExpenses, "amount")

    return expenseToSplit && <Card>

        {newExpenses?.length > 0 && <div style={{ maxWidth: "50vw"}}>
            <Table
                scroll={{ y: "40vh" }}
                style={{marginBottom:"10px"}}
                size='small'
                pagination={false}
                dataSource={[ { ...expenseToSplit, key: -1 }]}
                columns={columns}
                rowClassName={(record) => isSameExpense(record, expenseToSplit) ? "bg-gray-200" : ""}
            />
            <Table
                scroll={{ y: "40vh" }}
                size='small'
                showHeader={false}
                pagination={false}
                dataSource={[...newExpenses]}
                columns={columns}
            />

        </div>}
        <Row>
            <Button type='dashed' onClick={()=>addNewExpense()}>ADD NEW EXPENSE </Button>

                <Button type='default'  onClick={() => resetExpenseToSplit()}>CANCEL SPLIT</Button>

            {newExpenses?.length > 1 && <Tooltip title={splitExpenseDiabled()}>
                <Button type='primary' disabled={!!splitExpenseDiabled()} onClick={() => split()}>SPLIT EXPENSE </Button>

            </Tooltip>}

        </Row>
    </Card>
}