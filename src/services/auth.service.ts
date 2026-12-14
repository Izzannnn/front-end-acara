import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { IActivation, IEmailRequest, ILogin, IRegister, IResetPassword } from "@/types/Auth";

const authServices = {
    register: (payload: IRegister) => {
        return instance.post(`${endpoint.AUTH}/register`, payload)
    },
    activation: (payload: IActivation) => {
        return instance.post(`${endpoint.AUTH}/activation`, payload)
    },
    resendActivation: (payload: IEmailRequest) =>
        instance.post(`${endpoint.AUTH}/resend-activation`, payload),
    forgotPassword: (payload: IEmailRequest) =>
        instance.post(`${endpoint.AUTH}/forgot-password`, payload),
    resetPassword: (payload: IResetPassword) =>
        instance.post(`${endpoint.AUTH}/reset-password`, payload),
    login: (payload : ILogin) => 
        instance.post(`${endpoint.AUTH}/login`, payload),
    getProfileWithToken: (token : string) => 
        instance.get(`${endpoint.AUTH}/me`, {
            headers:{
                Authorization: `Bearer ${token}`,
            },
        }),
}

export default authServices
