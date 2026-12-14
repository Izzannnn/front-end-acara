/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Gambar acara, artis, dan avatar dari Cloudinary (backend).
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  // Nama rute di spesifikasi (Bagian 12) diarahkan ke rute yang dipakai (keputusan W0: auth tetap di /auth/*).
  async redirects() {
    return [
      { source: "/login", destination: "/auth/login", permanent: false },
      { source: "/register", destination: "/auth/register", permanent: false },
      { source: "/forgot-password", destination: "/auth/forgot-password", permanent: false },
      { source: "/reset-password", destination: "/auth/reset-password", permanent: false },
      { source: "/admin/events/:id/edit", destination: "/admin/events/:id", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Halaman TixLy tidak boleh dibingkai situs lain (clickjacking). Popup Snap tetap jalan: itu iframe Midtrans di halaman kita.
          { key: "X-Frame-Options", value: "DENY" },
          // Kamera hanya untuk Scan QR di situs sendiri.
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
