import type { LegalSection } from "./Legal";

// Mengikuti aturan bisnis backend. Angka batas adalah nilai bawaan; nilai yang berlaku tampil saat checkout.
export const LEGAL_UPDATED = "14 Desember 2026";

export const TERMS_INTRO =
    "Dengan membuat akun atau membeli tiket di TixLy, kamu setuju dengan ketentuan berikut. Ketentuan khusus tiap acara (batas usia, barang bawaan, dan sejenisnya) ada di tab Syarat dan Ketentuan pada halaman acara.";

export const TERMS: LegalSection[] = [
    {
        heading: "Akun",
        items: [
            "Akun harus diaktifkan lewat email sebelum dipakai membeli tiket.",
            "Kamu bertanggung jawab menjaga kerahasiaan password. Ganti password dari halaman Profil bila merasa akun tidak aman.",
            "Admin dapat menonaktifkan akun yang menyalahgunakan layanan. Tiket yang sudah dibeli tetap berlaku.",
        ],
    },
    {
        heading: "Pembelian tiket",
        items: [
            "Halaman acara bisa dilihat tanpa login, tetapi membeli tiket wajib login.",
            "Satu transaksi berisi tiket dari satu acara, maksimal 5 tiket (batas ini dapat diubah admin dan selalu ditampilkan saat memilih tiket).",
            "Setiap jenis tiket punya harga, kuota, dan masa penjualan sendiri. Jenis yang kuotanya habis ditandai Sold Out.",
            "Penjualan tutup otomatis saat acara dimulai, dan dapat ditutup lebih awal oleh admin.",
            "Harga yang berlaku adalah harga saat order dibuat.",
        ],
    },
    {
        heading: "Pembayaran",
        items: [
            "Pembayaran diproses oleh Midtrans. Metode yang tersedia mengikuti pilihan di jendela pembayaran Midtrans.",
            "Setelah order dibuat, kuota tiket disimpan untukmu selama batas waktu pembayaran (bawaan 15 menit, tampil sebagai hitung mundur).",
            "Bila tidak dibayar sampai batas waktu, order kedaluwarsa, kuota dilepas, dan poin yang sempat dipakai dikembalikan.",
            "Status pembayaran yang berlaku adalah status yang tercatat di TixLy setelah konfirmasi dari Midtrans, bukan tampilan di jendela pembayaran.",
            "Pembayaran yang masuk setelah order kedaluwarsa tidak menerbitkan tiket. Hubungi admin untuk penyelesaiannya.",
        ],
    },
    {
        heading: "E-ticket dan masuk lokasi",
        items: [
            "Setiap tiket punya satu kode QR unik yang tampil di menu Tiket Saya setelah pembayaran berhasil.",
            "Satu QR hanya bisa dipindai sekali. Tiket yang sudah dipindai tidak bisa dipakai lagi.",
            "Jangan membagikan atau mengunggah QR tiketmu. Siapa pun yang lebih dulu memindai QR tersebut dianggap pemegang tiket.",
            "TixLy tidak bertanggung jawab atas tiket yang dibeli di luar TixLy.",
        ],
    },
    {
        heading: "Pembatalan dan pengembalian dana",
        items: [
            "Tiket yang sudah dibayar tidak dapat dibatalkan atau dikembalikan dananya, termasuk bila kamu berhalangan hadir.",
            "Pengecualian: bila acara dibatalkan oleh penyelenggara, pengembalian dana diurus secara manual oleh admin TixLy di luar sistem. Kamu akan menerima notifikasi berisi kontak admin.",
            "Saat acara dibatalkan, order yang belum dibayar ikut dibatalkan, dan poin yang dipakai di order acara tersebut dikembalikan otomatis.",
            "Perubahan jadwal atau lokasi diumumkan lewat notifikasi di aplikasi.",
        ],
    },
    {
        heading: "Poin reward",
        items: [
            "Kamu mendapat 1 poin untuk setiap Rp1.000 yang dibayar (dibulatkan ke bawah), dihitung dari total setelah potongan poin.",
            "Poin masuk setelah pembayaran berhasil.",
            "1 poin bernilai Rp10 potongan, dan maksimal 50% dari subtotal order boleh dibayar dengan poin.",
            "Poin tidak bisa diuangkan atau dipindahkan ke akun lain.",
            "Nilai di atas adalah nilai bawaan dan dapat diubah admin. Perubahan hanya berlaku untuk order baru.",
        ],
    },
    {
        heading: "Perubahan ketentuan",
        items: [
            "Ketentuan ini dapat diperbarui. Tanggal pembaruan tertulis di bagian atas halaman ini.",
            "Order yang sudah dibuat mengikuti ketentuan yang berlaku saat order dibuat.",
        ],
    },
];

export const PRIVACY_INTRO =
    "Halaman ini menjelaskan data apa yang TixLy simpan, untuk apa, dan siapa saja yang dapat melihatnya.";

export const PRIVACY: LegalSection[] = [
    {
        heading: "Data yang kami simpan",
        items: [
            "Data akun: nama lengkap, username, email, dan password. Password disimpan dalam bentuk hash, bukan teks asli.",
            "Data profil opsional: nomor HP dan foto profil.",
            "Data aktivitas: order, tiket dan status check-in, riwayat poin, wishlist, dan notifikasi.",
            "Data pembayaran: ID transaksi dan metode pembayaran dari Midtrans. TixLy tidak menyimpan nomor kartu atau data rekeningmu.",
        ],
    },
    {
        heading: "Cara kami memakai data",
        items: [
            "Mengelola akun, memproses pesanan, menerbitkan e-ticket, dan memvalidasi tiket di pintu masuk.",
            "Mengirim email aktivasi akun dan tautan reset password.",
            "Mengirim notifikasi di aplikasi tentang pesanan, poin, dan pengumuman acara yang kamu beli atau simpan.",
            "Menyusun laporan penjualan untuk admin.",
        ],
    },
    {
        heading: "Pihak yang menerima data",
        items: [
            "Midtrans, untuk memproses pembayaran.",
            "Cloudinary, untuk menyimpan foto profil dan gambar acara.",
            "Penyedia layanan email, untuk mengirim email akun.",
            "Admin TixLy, yang dapat melihat data pembeli untuk keperluan transaksi, check-in, dan bantuan.",
            "Kami tidak menjual data pribadimu.",
        ],
    },
    {
        heading: "Cookie dan sesi",
        items: [
            "TixLy memakai cookie sesi login (httpOnly) agar kamu tetap masuk. Cookie ini tidak bisa dibaca oleh skrip halaman.",
            "TixLy tidak memasang cookie iklan atau pelacak pihak ketiga. Jendela pembayaran Midtrans dapat memakai cookie milik Midtrans.",
        ],
    },
    {
        heading: "Hak kamu",
        items: [
            "Kamu dapat mengubah nama, nomor HP, foto, dan password dari halaman Profil.",
            "Untuk meminta salinan data atau penghapusan akun, hubungi admin lewat kontak di bawah. Data transaksi yang sudah lunas dapat tetap disimpan untuk keperluan pembukuan.",
        ],
    },
    {
        heading: "Keamanan",
        items: [
            "Koneksi ke TixLy memakai HTTPS. Akses data dibatasi sesuai peran (member atau admin).",
            "Jangan membagikan password atau QR tiketmu kepada orang lain.",
        ],
    },
];
