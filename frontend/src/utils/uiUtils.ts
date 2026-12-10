import { notification } from "antd";

export function showError(message:string="Unexpected error"){
    notification.error({
                message
            })
}