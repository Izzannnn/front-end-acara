const environment = {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    AUTH_SECRET: process.env.NEXTAUTH_SECRET,
    // Opsional: email kontak di footer/landing dan info akun dinonaktifkan. Kosong = tautan disembunyikan.
    CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
    // Client Key Midtrans (aman di klien). MIDTRANS_ENV: "sandbox" (default) atau "production".
    MIDTRANS_CLIENT_KEY: process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "",
    MIDTRANS_ENV: process.env.NEXT_PUBLIC_MIDTRANS_ENV === "production" ? "production" : "sandbox",
}

export default environment
