import instance from "@/libs/axios/instance";
import endpoint from "./endpoint.constant";
import { IActivation, IEmailRequest, ILogin, IRegister, IResetPassword } from "@/types/Auth";
import { IChangePassword, IMe, IUpdateProfile } from "@/types/Member";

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
    me: () => instance.get<{ data: IMe }>(`${endpoint.AUTH}/me`),
    updateProfile: (payload: IUpdateProfile) => instance.put<{ data: IMe }>(`${endpoint.AUTH}/me`, payload),
    updateAvatar: (file: File) => {
        const form = new FormData();
        form.append("file", file);
        return instance.put<{ data: IMe }>(`${endpoint.AUTH}/me/avatar`, form, { headers: { "Content-Type": "multipart/form-data" }, timeout: 60000 });
    },
    changePassword: (payload: IChangePassword) => instance.put(`${endpoint.AUTH}/me/password`, payload),
}

export default authServices
