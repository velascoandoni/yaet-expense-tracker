import { Button, Card, ColorPicker, Input, Table, Tooltip } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { useCreateExpenseTypeMutation, useGetExpenseTypesQuery, useUpdateExpenseTypeMutation } from '../redux/api/expenseTypesApi';
import { isValidString } from '../utils/basicUtils';
import EmojiChooser from './Controls/EmojiChooser';
import TypeTag from './TypeTag';
import CustomCard from './General/CustomCard';
import type { CreateExpenseType, ExpenseType } from '../../../types/types';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave } from '@fortawesome/free-solid-svg-icons';
import { showError } from '../utils/uiUtils';
export function ExpenseTypeSettings({

}) {
    const [createExpenseType, result] = useCreateExpenseTypeMutation()
    const [updateExpenseType, r] = useUpdateExpenseTypeMutation()

    const defaultNewType:CreateExpenseType = { 
        type_id: 0,
        color:undefined,
        name:"",
        emoji:undefined,
        text_color:undefined        
    }
    function isNew(type:ExpenseType|CreateExpenseType) {
        return type
    }


    async function createOrUpdateType(type:ExpenseType) {
        var newTypeResponse:Awaited<ReturnType<typeof createNewType>> | Awaited<ReturnType<typeof updateType>>;

        if (isNew(type)) newTypeResponse=await createNewType(type)
        else newTypeResponse=await updateType(type)
    
        if (newTypeResponse.error) {
            const errorData = 'data' in newTypeResponse.error ? newTypeResponse.error.data : undefined
            const errorMessage = errorData && typeof errorData === 'object' && 'message' in errorData && typeof errorData.message === 'string'
                ? errorData.message
                : undefined
            return showError(errorMessage || `Eror ${isNew(type) ? "creating" : "updating"} expense type`)
        }

        if(newTypeResponse.data){
            const newType=newTypeResponse.data
            setModifiedTypes(prev=>{
                let newTypes=prev.map(t=>type.type_id===t.type_id?newType:t)
                newTypes=[...newTypes,defaultNewType]
                return newTypes
            })
        }

    }
    async function createNewType(t:ExpenseType) {
        return await createExpenseType(t)
    }
    async function updateType(t:ExpenseType) {
        return await updateExpenseType(t)
    }


    function isNewTypeIncomplete() {
        let testNewType=newType as ExpenseType
        if (!isValidString(testNewType.name)) return "Name required"
        if (!isValidString(testNewType.emoji)) return "Emoji required"
        if (!isValidString(testNewType.color)) return "Color required"
        if (!isValidString(testNewType.text_color)) return "Text color required"

        return false

    }
    function isTypeModified(type:ExpenseType){
        let modifiedType=modifiedTypes.find(t=>t.type_id===type.type_id)
        if (!modifiedType) return false
        if( modifiedType.name == type.name &&
            modifiedType.color == type.color &&
            modifiedType.emoji == type.emoji &&
            modifiedType.text_color == type.text_color
        )
            return "Not modified"

        return false
    }
    function isTypeBtnDisabled(type:ExpenseType) {
        if(isNew(type))
            return isNewTypeIncomplete()
        else
            return isTypeModified(type)

    }





    const {
        data: types
    } = useGetExpenseTypesQuery(undefined)

    const [modifiedTypes, setModifiedTypes] = useState<(ExpenseType|CreateExpenseType)[]>([])

    const newType=useMemo(()=>{
        return modifiedTypes.find(t=>isNew(t))
    },[modifiedTypes])
    useEffect(()=>{
        setModifiedTypes([...types||[],defaultNewType])
    },[types])
    function updateNameOnInput(e:React.FormEvent<HTMLInputElement>,type:ExpenseType){
        const {target}=e
        if(isNew(type)){

            var name=(target as HTMLInputElement).value
            createOrUpdateType({ ...type, name })
        
        }
    }
    const columns = [
        {
            key: "type_id",
            dataIndex: "type_id",
            title: "ID",
            width:1,
        },
        {
            key: "emoji",
            dataIndex: "emoji",
            width:1,
            title: "EMOJI",
            render: (v:ExpenseType["emoji"], type:ExpenseType)  => {
                return <EmojiChooser  emoji={type?.emoji} selectEmoji={(newEmoji: string) => createOrUpdateType({ ...type, emoji: newEmoji })} />
            }
        },
        {
            key: "name",
            dataIndex: "name",
            title: "TIPO",
            render: (v:ExpenseType["name"], type:ExpenseType) => {
                return <Input defaultValue={v} onInput={e=>updateNameOnInput(e,type)} onKeyDown={({key,target})=>key=="Enter"? createOrUpdateType({ ...type,name:(target as HTMLInputElement).value}):""}/>
            }
        },
        {
            key: "color",
            dataIndex: "color",
            title: "COLOR",
            width:1,
            render: (v:ExpenseType["color"], type:ExpenseType)  => {
                return <ColorPicker style={{width:"7em",justifyContent:"left"}} defaultValue={v} onChangeComplete={newColor => createOrUpdateType({ ...type, color: newColor.toHexString() })} showText defaultFormat='hex' />
           
            }
        },
        {
            key: "text_color",
            dataIndex: "text_color",
            title: "COLOR TEXTO",
            width:1,
            render: (v:ExpenseType["text_color"], type:ExpenseType)  => {
                return <ColorPicker style={{width:"7em",justifyContent:"left"}} defaultValue={v} onChangeComplete={newColor => createOrUpdateType({ ...type, text_color: newColor.toHexString() })} showText defaultFormat='hex' />
            }
        },
        {
            key: "text_color",
            dataIndex: "text_color",
            title: "PREVIEW",
            width:40,
            render: (v:ExpenseType["text_color"], type:ExpenseType) => {
                return <TypeTag type={type} />
            }
        },
        {
            key: "type_id",
            dataIndex: "type_id",
            title: "ACT:",
            width:40,
            render: (v:ExpenseType["text_color"], type:ExpenseType) => {
                return <>
                        <Tooltip title={isTypeBtnDisabled(type)}>
                            <Button type="primary" disabled={!!isTypeBtnDisabled(type)} onClick={() => createOrUpdateType(type)}><FontAwesomeIcon icon={faSave}/></Button>
                        </Tooltip>
                    </>
                
            }
        },
    ]
    const types_sorted = [...types || []].sort((a, b) => a.type_id - b.type_id) || []
    console.log([...types_sorted, newType])
    return <CustomCard bodyStyle={{ height: "100%", overflow: "hidden"}} noPadding style={{ height: "95%",width:"60%", flexGrow: 10, alignContent: "space-between", display: "flex", flexDirection: "column", padding: "0px" }}>
        <div className={`custom-table-container sticky-headers`} style={{ maxHeight: "100%" }}
        >
            <Table
                dataSource={[...types_sorted, newType as ExpenseType]}
                rowKey={"type_id"}
                className='darkTable'
                size='small'
                columns={columns?.map(c=>{return {...c,align:"center"}})}
                scroll={{ x: 'max-content' }}
                style={{ borderCollapse: "collapse", minWidth: "1000px"}}
                pagination={false}
                rowHoverable

            />

        </div>
    </CustomCard>

}