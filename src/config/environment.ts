const environment = {
    API_URL: process.env.NEXT_PUBLIC_API_URL,
    AUTH_SECRET: process.env.NEXTAUTH_SECRET,
    // Opsional: email kontak di footer/landing dan info akun dinonaktifkan. Kosong = tautan disembunyikan.
    CONTACT_EMAIL: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
}

export default environment
