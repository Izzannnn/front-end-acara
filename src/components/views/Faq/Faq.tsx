import { Accordion, AccordionItem } from "@nextui-org/react";
import Link from "next/link";
import Button from "@/components/ui/Button";

const FAQ = [
    { q: "Apakah harus login untuk melihat acara?", a: "Tidak. Daftar dan detail acara bisa dilihat tanpa login. Login baru diperlukan saat membeli tiket atau menyimpan acara ke wishlist." },
    { q: "Berapa tiket yang bisa dibeli sekaligus?", a: "Maksimal 5 tiket per transaksi untuk satu acara. Batas ini bisa diubah admin; jumlah yang berlaku tampil saat memilih tiket." },
    { q: "Berapa lama waktu untuk membayar?", a: "Setelah menekan Bayar, kuota tiketmu disimpan selama batas waktu pembayaran (bawaan 15 menit). Hitung mundurnya tampil di halaman status pembayaran dan di Tiket Saya." },
    { q: "Pembayaran sudah berhasil tapi status masih pending?", a: "Konfirmasi dari Midtrans kadang butuh beberapa saat. Buka halaman status pembayaran lalu tekan Cek status. Bila setelah batas waktu masih belum berubah, hubungi admin dengan menyertakan kode order." },
    { q: "Apa yang terjadi bila saya tidak membayar?", a: "Order kedaluwarsa otomatis, kuota tiket dilepas, dan poin yang sempat dipakai dikembalikan ke saldo. Kamu bisa membuat order baru selama tiket masih tersedia." },
    { q: "Di mana e-ticket saya?", a: "Di menu Tiket Saya, tab Aktif. Buka ordernya untuk melihat QR tiap tiket. Satu tiket punya satu QR, jadi beli 3 tiket berarti 3 QR." },
    { q: "Bolehkah QR tiket dibagikan?", a: "Boleh kamu berikan ke teman yang memakai tiket itu, tetapi jangan diunggah ke media sosial. Satu QR hanya bisa dipindai sekali, dan yang lebih dulu dipindai yang dianggap sah." },
    { q: "Bisakah tiket di-refund?", a: "Tidak, kecuali acara dibatalkan penyelenggara. Pengembalian dana untuk acara yang dibatalkan diurus manual oleh admin; kamu akan menerima notifikasi berisi kontaknya." },
    { q: "Bagaimana cara kerja poin?", a: "Setiap Rp1.000 yang dibayar memberi 1 poin setelah pembayaran berhasil. Saat checkout, 1 poin bernilai Rp10 dan bisa menutup maksimal 50% subtotal. Riwayatnya ada di menu Rewards." },
    { q: "Saya tidak menerima email aktivasi.", a: "Periksa folder spam, lalu minta kirim ulang lewat tautan di halaman login. Tautan aktivasi dan reset password hanya berlaku terbatas." },
];

const Faq = () => (
    <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Pertanyaan yang sering ditanyakan</h1>
        <p className="mt-3 text-[#6F6256]">Belum terjawab? Baca <Link href="/panduan" className="font-semibold underline hover:text-brand">Panduan</Link> atau <Link href="/syarat-ketentuan" className="font-semibold underline hover:text-brand">Syarat dan Ketentuan</Link>.</p>
        <Accordion variant="splitted" selectionMode="multiple" className="mt-8 px-0" itemClasses={{ base: "border-2 border-ink/15 shadow-none", title: "font-display font-bold", content: "pb-4 text-[#5C5045]" }}>
            {FAQ.map((item) => <AccordionItem key={item.q} aria-label={item.q} title={item.q}>{item.a}</AccordionItem>)}
        </Accordion>
        <div className="mt-10 flex justify-center"><Button as={Link} href="/home" size="lg">Cari Event</Button></div>
    </div>
);

export default Faq;
