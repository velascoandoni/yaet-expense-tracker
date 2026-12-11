import { faSave, faTrash } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, ColorPicker, Input, Table, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import type { ApiErrorResponse } from '../../../types/apiErrorResponse';
import type { CreateExpenseType, ExpenseType } from '../../../types/types';
import { useCreateExpenseTypeMutation, useDeleteExpenseTypeMutation, useGetExpenseTypesQuery, useUpdateExpenseTypeMutation } from '../redux/api/expenseTypesApi';
import { isValidId, isValidString } from '../utils/basicUtils';
import { showError, showSucces } from '../utils/uiUtils';
import EmojiChooser from './Controls/EmojiChooser';
import CustomCard from './General/CustomCard';
import TypeTag from './TypeTag';
const defaultNewType: CreateExpenseType = {
    type_id: -1,
    color: "#ffffff",
    name: "",
    emoji: undefined,
    text_color: "#000000"
}
export function ExpenseTypeSettings() {
    const [createExpenseType] = useCreateExpenseTypeMutation()
    const [updateExpenseType] = useUpdateExpenseTypeMutation()
    const [deleteExpenseType] = useDeleteExpenseTypeMutation()



    function isNew(type: ExpenseType | CreateExpenseType) {
        return !type || isNewById(type.type_id)
    }
    function isNewById(type_id: ExpenseType["type_id"] | CreateExpenseType["type_id"]) {
        return !type_id || type_id <= 0
    }



    async function createType(type: ExpenseType | CreateExpenseType) {
        if (isNewTypeIncomplete(type)) return false

        const response = await createExpenseType(type)
        if (response.error || !response.data) {
            const errorData = response.error && 'data' in response.error ? response.error.data : undefined
            const errorMessage = errorData && typeof errorData === 'object' && 'message' in errorData && typeof errorData.message === 'string'
                ? errorData.message
                : undefined
            return showError(errorMessage || "Error creating expense type")
        }
        showSucces("Expense type created succesfully!")
        setModifiedTypes(prev => [
            ...prev.filter(t => !isNew(t)),
            response.data,
            defaultNewType
        ])
    }

    async function updateType(type: ExpenseType) {
        const response = await updateExpenseType(type)
        if (response.error) {
            const errorData = 'data' in response.error ? response.error.data : undefined
            const errorMessage = errorData && typeof errorData === 'object' && 'message' in errorData && typeof errorData.message === 'string'
                ? errorData.message
                : undefined
            return showError(errorMessage || "Error updating expense type")
        }

        setModifiedTypes(prev =>
            prev.map(t => t.type_id === type.type_id ? response.data : t)
        )
    }


    function saveType(type: ExpenseType | CreateExpenseType, changes: Partial<ExpenseType>) {
        if (isNew(type)) {
            setModifiedTypes(prev =>
                prev.map(t => t.type_id === type.type_id ? { ...t, ...changes } : t)
            )
            return
        }

        const updatedType = { ...type, ...changes } as ExpenseType
        setModifiedTypes(prev =>
            prev.map(t => t.type_id === type.type_id ? updatedType : t)
        )
        return updateType(updatedType)
    }

    async function deleteType(type: ExpenseType) {
        if (!type || !isValidId(type.type_id)) return false

        const deletedExpenseResponse = await deleteExpenseType(type.type_id)
        if (deletedExpenseResponse.error) {
            if ('data' in deletedExpenseResponse.error) {
                const errorResponse = deletedExpenseResponse.error.data as ApiErrorResponse
                showError(errorResponse?.message)
                return;
            }
            showError("Unexpected error")
            return
        }
        setModifiedTypes(prev=>{
            return prev.filter(t=>t.type_id!=type.type_id)
        })
        showSucces("Expense type deleted succesfully!")

    }

    function isNewTypeIncomplete(type = newType) {
        if (!type) return "UnexpectedError"
        const testNewType = type
        if (!isValidString(testNewType.name)) return "Name required"
        if (!isValidString(testNewType.emoji)) return "Emoji required"
        if (!isValidString(testNewType.color)) return "Color required"
        if (!isValidString(testNewType.text_color)) return "Text color required"

        return false

    }
    function isTypeModified(type: ExpenseType) {
        const modifiedType = modifiedTypes.find(t => t.type_id === type.type_id)
        if (!modifiedType) return false
        if (modifiedType.name == type.name &&
            modifiedType.color == type.color &&
            modifiedType.emoji == type.emoji &&
            modifiedType.text_color == type.text_color
        )
            return "Not modified"

        return false
    }
    function isTypeBtnDisabled(type: ExpenseType) {
        if (isNew(type))
            return isNewTypeIncomplete()
        else
            return isTypeModified(type)

    }





    const {
        data: types
    } = useGetExpenseTypesQuery(undefined)

    const [modifiedTypes, setModifiedTypes] = useState<(ExpenseType | CreateExpenseType)[]>([])

    const newType = modifiedTypes.find(t => isNew(t))

    useEffect(() => {
        console.log("Updating Types")
        setModifiedTypes([...types || [], defaultNewType])
    }, [types])
    function updateNameOnInput(e: React.FormEvent<HTMLInputElement>, type: ExpenseType) {
        const { target } = e
        const name = (target as HTMLInputElement).value
        saveType(type, { name })
    }
    const columns = [
        {
            key: "type_id",
            dataIndex: "type_id",
            title: "ID",
            width: 1,
            render: (type_id: ExpenseType["type_id"]) => {
                return isNewById(type_id) ? "-" : type_id
            }
        },
        {
            key: "emoji",
            dataIndex: "emoji",
            width: 1,
            title: "EMOJI",
            render: (_v: ExpenseType["emoji"], type: ExpenseType) => {
                if(isNew(type))
                    console.log("ON emoji chooser: ",type?.name)
                return <EmojiChooser emoji={type?.emoji} selectEmoji={(newEmoji: string) =>{ 
                    if(isNew(type))
                        console.log("ON emoji chooser: ",type?.name)
                    saveType(type, { emoji: newEmoji })}} />
            }
        },
        {
            key: "name",
            dataIndex: "name",
            title: "TIPO",
            render: (v: ExpenseType["name"], type: ExpenseType) => {
                return <Input  value={v ?? ""} onInput={e => updateNameOnInput(e, type)} onKeyDown={({ key, target }) => key == "Enter" ? saveType(type, { name: (target as HTMLInputElement).value }) : ""} />
            }
        },
        {
            key: "color",
            dataIndex: "color",
            title: "COLOR",
            width: 1,
            render: (v: ExpenseType["color"], type: ExpenseType) => {
                return <ColorPicker disabledAlpha autoAdjustOverflow style={{ width: "7em", justifyContent: "left" }} value={v} onChangeComplete={newColor => saveType(type, { color: newColor.toHexString() })} showText defaultFormat='hex' />

            }
        },
        {
            key: "text_color",
            dataIndex: "text_color",
            title: "COLOR TEXTO",
            width: 1,
            render: (v: ExpenseType["text_color"], type: ExpenseType) => {
                return <ColorPicker disabledAlpha autoAdjustOverflow style={{ width: "7em", justifyContent: "left" }} value={v} onChangeComplete={newColor => saveType(type, { text_color: newColor.toHexString() })} showText defaultFormat='hex' />
            }
        },
        {
            key: "text_color",
            dataIndex: "text_color",
            title: "PREVIEW",
            width: 1,
            render: (v: ExpenseType["text_color"], type: ExpenseType) => {
                return <TypeTag type={type} />
            }
        },
        {
            key: "action",
            dataIndex: "action_button",
            title: "",
            width: 40,
            render: (v: ExpenseType["text_color"], type: ExpenseType) => {
                return <div style={{ display: "flex", flexDirection: "row", gap: "10px" }}>
                    {isNew(type) ? <Tooltip title={isTypeBtnDisabled(type)}>
                        <Button type="dashed" disabled={!!isTypeBtnDisabled(type)} onClick={() => createType(type)}><FontAwesomeIcon icon={faSave} /></Button>
                    </Tooltip> : <Tooltip>
                        <Button type="dashed" onClick={() => deleteType(type)}><FontAwesomeIcon icon={faTrash} /></Button>
                    </Tooltip>}
                </div>

            }
        },
    ]
    const types_sorted = ([...modifiedTypes.filter(t=>!isNew(t)) || []] as ExpenseType[]).sort((a, b) => a.type_id - b.type_id) || []
    console.log("NewType on render: ", newType?.name)
    return <CustomCard bodyStyle={{ height: "100%", overflow: "hidden" }} noPadding style={{ height: "95%", width: "60%", flexGrow: 10, alignContent: "space-between", display: "flex", flexDirection: "column", padding: "0px" }}>
        <div className={`custom-table-container sticky-headers`} style={{ maxHeight: "100%" }}
        >
            <Table
                dataSource={[...types_sorted, newType as ExpenseType]}
                rowKey={"type_id"}
                className='darkTable hide-action-separator '
                size='small'
                columns={columns?.map(c => { return { ...c, align: "center" } })}
                scroll={{ x: 'max-content' }}
                style={{ borderCollapse: "collapse", minWidth: "1000px" }}
                pagination={false}
                rowHoverable

            />

        </div>
    </CustomCard>

}