import Link from "next/link";
import environment from "@/config/environment";
import { AUTH_ERROR, AUTH_ERROR_MESSAGES } from "@/utils/auth-errors";

interface PropTypes {
    code?: string;
}

// Pesan error login: kode dari authorize() diterjemahkan, pesan lain (mis. rate limit) ditampilkan apa adanya.
const AuthErrorMessage = (props: PropTypes) => {
    const { code } = props;
    if (!code) return null;
    return (
        <div role="alert" className="mb-2 rounded-xl border border-danger/40 bg-danger-50 px-3 py-2 text-sm font-medium text-danger">
            <p>{AUTH_ERROR_MESSAGES[code] ?? code}</p>
            {code === AUTH_ERROR.NOT_ACTIVATED && (
                <Link href="/auth/resend-activation" className="mt-1 inline-block font-semibold text-ink underline">
                    Kirim ulang email aktivasi
                </Link>
            )}
            {code === AUTH_ERROR.DISABLED && environment.CONTACT_EMAIL && (
                <a href={`mailto:${environment.CONTACT_EMAIL}`} className="mt-1 inline-block font-semibold text-ink underline">
                    {environment.CONTACT_EMAIL}
                </a>
            )}
        </div>
    );
};

export default AuthErrorMessage;
