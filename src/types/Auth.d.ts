import { User, Session } from "next-auth";
import { JWT } from "next-auth/jwt";

interface IRegister {
    fullname: string;
    username: string;
    email: string;
    password:string;
    confirmPassword:string
}

interface ILogin {
    identifier: string;
    password: string
}

interface IActivation{
    code: string
}

interface IEmailRequest {
    email: string
}

interface IResetPassword {
    token: string;
    password: string;
    confirmPassword: string
}

interface UserExtended extends User{
    // Ejaan "accesToken" (satu s) dipertahankan: tersimpan di cookie sesi yang sudah ada. Jangan di-rename tanpa migrasi sesi.
    accesToken?: string;
    // Waktu kedaluwarsa token backend (ms), dari klaim exp JWT backend.
    accessTokenExpires?: number;
    // Role disalin saat login dan tidak diperbarui sampai login ulang. Backend tetap mengecek role/isDisabled
    // di tiap request, jadi UI wajib menangani 401/403 dari API, jangan hanya mengandalkan nilai ini.
    role?: string;
    _id?: string;
    fullname?: string;
    username?: string;
    profilePicture?: string;
}

interface SessionExtended extends Session {
    accessToken?: string;
    // true bila token backend sudah kedaluwarsa; klien menganggapnya sesi berakhir.
    expired?: boolean;
}

interface JWTExtended extends JWT {
    user?: UserExtended
}

export type {IRegister, 
    IActivation, 
    IEmailRequest,
    IResetPassword,
    JWTExtended, 
    SessionExtended, 
    UserExtended,
    ILogin}
