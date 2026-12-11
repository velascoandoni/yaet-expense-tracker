import { notification } from "antd";
export function showError(message:string="Unexpected error"){
    notification.error({
                message
            })
}

export function showSucces(message:string="Operation completed succesfully!"){
    notification.success({
                message
            })
}
