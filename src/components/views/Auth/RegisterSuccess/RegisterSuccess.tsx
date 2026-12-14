import { Button } from "@nextui-org/react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/router"

const RegisterSucces = () => {
    const router = useRouter()
    return (
        <div className="flex w-full flex-col items-center justify-center gap-10 p-4">
            <div className="flex flex-col items-center justify-center gap-10">
                <Image
                    src="/images/general/logo.png"
                    alt="TixLy"
                    width={180}
                    height={109}
                />

                <Image
                    src="/images/illustrations/email-send.svg"
                    alt="success"
                    width={300}
                    height={300}
                />
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-3xl font-bold text-warning-500">
                    Pendaftaran Berhasil
                </h1>
                <p className="text-xl font-bold text-default-500">
                    Cek email kamu untuk mengaktifkan akun.
                </p>
                <Button className="mt-4 w-fit" variant="bordered" color="warning"
                onClick={() => router.push('/')}>
                    Kembali ke Beranda
                </Button>
                <Link href="/auth/resend-activation" className="text-small font-semibold text-[#fb7121e0]">
                    Email belum masuk? Kirim ulang aktivasi
                </Link>
            </div>
        </div>
    )
}

export default RegisterSucces