import { CiBullhorn, CiGrid41, CiMoneyBill, CiReceipt, CiSettings, CiShoppingTag, CiUser, CiViewList } from "react-icons/ci";
import { BsQrCodeScan } from "react-icons/bs";

// Sidebar admin sesuai Bagian 7 spesifikasi. "Kembali ke Website" dan "Keluar" ada di bawah sidebar.
const SIDEBAR_ADMIN = [
    { key: "dashboard", label: "Dashboard", href: "/admin/dashboard", icon: <CiGrid41 /> },
    { key: "events", label: "Kelola Tiket Acara", href: "/admin/events", icon: <CiViewList /> },
    { key: "categories", label: "Kategori", href: "/admin/categories", icon: <CiShoppingTag /> },
    { key: "transactions", label: "Transaksi", href: "/admin/transactions", icon: <CiReceipt /> },
    { key: "finance", label: "Kelola Keuangan", href: "/admin/finance", icon: <CiMoneyBill /> },
    { key: "scan", label: "Scan QR", href: "/admin/scan", icon: <BsQrCodeScan /> },
    { key: "users", label: "Kelola Pengguna", href: "/admin/users", icon: <CiUser /> },
    { key: "announcements", label: "Pengumuman", href: "/admin/announcements", icon: <CiBullhorn /> },
    { key: "settings", label: "Pengaturan", href: "/admin/settings", icon: <CiSettings /> },
]

export { SIDEBAR_ADMIN }
