import environment  from "@/config/environment";
import axios from "axios";
import { getAccessToken } from "@/libs/auth/session-token";
import { handleSessionExpired } from "@/libs/auth/client-state";

const headers = {
    "Content-Type" : "application/json"
}

// 401 dari endpoint ini berarti kredensial/kode salah, bukan sesi habis.
const PUBLIC_AUTH_PATHS = [
    "/auth/login",
    "/auth/register",
    "/auth/activation",
    "/auth/resend-activation",
    "/auth/forgot-password",
    "/auth/reset-password",
];

const instance = axios.create({
    baseURL: environment.API_URL,
    headers,
    timeout: 60 * 1000,
});

instance.interceptors.request.use(
    async (request) => {
        // Di server (NextAuth authorize, getServerSideProps) token dikirim eksplisit bila perlu.
        if (typeof window !== "undefined" && !request.headers.Authorization) {
            const token = await getAccessToken();
            if (token) request.headers.Authorization = `Bearer ${token}`;
        }
        return request
    },
    (error) => Promise.reject(error)
)

instance.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        const url = (axios.isAxiosError(error) && error.config?.url) || "";
        const hadToken = axios.isAxiosError(error) && Boolean(error.config?.headers?.Authorization);
        if (status === 401 && hadToken && !PUBLIC_AUTH_PATHS.some((path) => url.startsWith(path))) {
            void handleSessionExpired();
        }
        return Promise.reject(error)
    }
)

export default instance
