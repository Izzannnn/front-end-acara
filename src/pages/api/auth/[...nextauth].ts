import environment from "@/config/environment";
import NextAuth from "next-auth";
import CredentialsProvider  from "next-auth/providers/credentials";
import { JWTExtended, SessionExtended, UserExtended } from "@/types/Auth";
import authServices from "@/services/auth.service";
import { getErrorMessage, getErrorStatus } from "@/utils/error";
import { isAccessTokenExpired, jwtExpiresAt, toLoginErrorCode } from "@/utils/auth-errors";

// Sama dengan default JWT_EXPIRES_IN backend (7d). Batas sebenarnya tetap exp token backend
// (accessTokenExpires), jadi sesi web tidak pernah lebih lama dari token backend walau maxAge bergulir.
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export default NextAuth({
    session: {
        strategy: "jwt",
        maxAge: SESSION_MAX_AGE_SECONDS,
    },
    secret: environment.AUTH_SECRET,
    providers: [
        CredentialsProvider({
            id:"credentials",
            name: "credentials",
            credentials: {
                identifier: {label : "identifier", type:"text"},
                password: {label: "password", type: "password"}
            },
            async authorize(
                credentials: Record<"identifier" | "password", string> | undefined,
            ): Promise<UserExtended | null>{
                const {identifier, password} = credentials as {
                    identifier: string;
                    password: string;
                }

                // Error yang dilempar di sini sampai ke UI sebagai result.error dari signIn(redirect:false).
                let accessToken: string;
                try {
                    const result = await authServices.login({ identifier, password });
                    accessToken = result.data.data;
                } catch (error) {
                    throw new Error(toLoginErrorCode(getErrorStatus(error), getErrorMessage(error)));
                }

                let user: UserExtended;
                try {
                    const me = await authServices.getProfileWithToken(accessToken);
                    user = me.data.data;
                } catch (error) {
                    throw new Error(getErrorMessage(error));
                }

                if (!accessToken || !user?._id) return null;

                user.accesToken = accessToken;
                user.accessTokenExpires = jwtExpiresAt(accessToken);
                return user
            }
        })
    ],
    callbacks: {
        async jwt(
            { token,user }: 
            {token: JWTExtended; 
                user: UserExtended | null;
            }){
                if(user){
                    token.user = user;
                }

                return token
            },
            async session({session,token,}:{
                session: SessionExtended;
                token: JWTExtended;
            }){
                session.user = token.user;
                if (isAccessTokenExpired(token.user?.accessTokenExpires)) {
                    session.expired = true;
                    session.accessToken = undefined;
                } else {
                    session.accessToken = token.user?.accesToken;
                }
                return session
            }
    }
})
