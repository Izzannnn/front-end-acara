import Link from "next/link";
import { FiCreditCard, FiLogIn, FiSearch, FiSmartphone, FiTag } from "react-icons/fi";
import { BsQrCodeScan } from "react-icons/bs";
import Button from "@/components/ui/Button";

const STEPS = [
    { icon: FiSearch, title: "Cari acara", text: "Buka halaman Event, cari nama acara atau artis, lalu saring berdasarkan kota, tanggal, dan genre." },
    { icon: FiTag, title: "Pilih tiket", text: "Di halaman acara, buka tab Tiket dan pilih jenis serta jumlah tiket sesuai batas per transaksi." },
    { icon: FiLogIn, title: "Masuk ke akun", text: "Login atau daftar akun. Pilihan tiketmu tetap tersimpan setelah login." },
    { icon: FiCreditCard, title: "Bayar sebelum batas waktu", text: "Bayar lewat Midtrans dengan metode pilihanmu. Bila waktu habis, pesanan dibatalkan otomatis." },
    { icon: FiSmartphone, title: "Terima e-ticket", text: "Setelah pembayaran berhasil, e-ticket dengan QR code muncul di menu Tiket Saya dan poin bertambah." },
    { icon: BsQrCodeScan, title: "Tunjukkan QR di lokasi", text: "Petugas memindai QR tiketmu di pintu masuk. Satu QR hanya bisa dipakai sekali." },
];

const Guide = () => (
    <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Cara pesan <span className="text-brand">tiket</span>
        </h1>
        <p className="mt-3 text-[#6F6256]">Enam langkah dari mencari acara sampai masuk ke lokasi.</p>

        <ol className="relative mt-8 space-y-6 border-l-2 border-dashed border-ink/20 pl-8">
            {STEPS.map((step, i) => (
                <li key={step.title} className="relative">
                    <span className="absolute -left-[3.05rem] grid h-10 w-10 place-items-center rounded-full border-2 border-ink bg-brand font-display font-bold" aria-hidden="true">
                        {i + 1}
                    </span>
                    <div className="rounded-2xl border-2 border-ink/15 bg-white p-5">
                        <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                            <step.icon aria-hidden="true" className="text-brand" />
                            {step.title}
                        </h2>
                        <p className="mt-1 text-sm text-[#5C5045]">{step.text}</p>
                    </div>
                </li>
            ))}
        </ol>

        <div className="mt-8 rounded-2xl bg-sand p-5 text-sm text-[#5C5045]">
            <p><span className="font-semibold text-ink">Penting:</span> tiket yang sudah dibayar tidak bisa di-refund, kecuali acara dibatalkan. Detailnya ada di <Link href="/syarat-ketentuan" className="font-semibold underline hover:text-brand">Syarat dan Ketentuan</Link>.</p>
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button as={Link} href="/home" size="lg">
                Cari Event
            </Button>
            <Button as={Link} href="/faq" size="lg" variant="secondary">
                Baca FAQ
            </Button>
        </div>
    </div>
);

export default Guide;
