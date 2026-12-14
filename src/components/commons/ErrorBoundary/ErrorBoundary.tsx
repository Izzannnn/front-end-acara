import { Component, ErrorInfo, ReactNode } from "react";

interface State {
    hasError: boolean;
}

// Menangkap error render di halaman supaya user melihat pesan, bukan layar kosong.
// Sengaja tanpa layout/provider: bagian itu bisa jadi sumber error-nya.
class ErrorBoundary extends Component<{ children: ReactNode }, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        // Hanya pesan dan stack komponen; tidak ada data sesi/token di sini.
        console.error("Render error:", error.message, info.componentStack);
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        return (
            <div role="alert" className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream px-6 text-center text-ink">
                <p className="font-display text-6xl font-extrabold text-brand" aria-hidden="true">Ups</p>
                <h1 className="font-display text-2xl font-bold">Halaman gagal ditampilkan</h1>
                <p className="max-w-md text-[#6F6256]">Terjadi kesalahan di aplikasi. Muat ulang halaman, atau kembali ke beranda.</p>
                <div className="flex gap-3">
                    <button type="button" onClick={() => window.location.reload()} className="rounded-xl border-2 border-ink bg-brand px-5 py-2.5 font-semibold">Muat ulang</button>
                    {/* Muat penuh (bukan Link): keluar dari state aplikasi yang error. */}
                    {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                    <a href="/" className="rounded-xl border-2 border-ink bg-white px-5 py-2.5 font-semibold">Beranda</a>
                </div>
            </div>
        );
    }
}

export default ErrorBoundary;
