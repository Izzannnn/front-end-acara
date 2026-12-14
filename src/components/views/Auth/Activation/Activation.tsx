import { Button } from "@nextui-org/react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/router"

interface PropTypes{
    status: 'success' | 'failed'
}

const Activation = (props: PropTypes) => {
    const router = useRouter()
    const {status} = props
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
                    src={status === 'success'? "/images/illustrations/success.svg" : "/images/illustrations/pending.svg"}
                    alt="success"
                    width={300}
                    height={300}
                />
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-3xl font-bold text-warning-500">
                   {status === 'success'? "Aktivasi Berhasil" : "Aktivasi Gagal"}
                </h1>
                <p className="text-xl font-bold text-default-500">
                    {status === 'success'? "Akunmu sudah aktif. Silakan login." : "Kode aktivasi tidak valid atau sudah kedaluwarsa."}
                </p>
                <Button className="mt-4 w-fit" variant="bordered" color="warning"
                onClick={() => router.push(status === 'success' ? '/auth/login' : '/')}>
                    {status === 'success' ? "Login" : "Kembali ke Beranda"}
                </Button>
                {status !== 'success' && (
                    <Link href="/auth/resend-activation" className="text-small font-semibold text-[#fb7121e0]">
                        Kirim ulang email aktivasi
                    </Link>
                )}
            </div>
        </div>
    )
}

export default Activation