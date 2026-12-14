import "@/styles/globals.css";
import { NextUIProvider } from "@nextui-org/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import type { AppProps } from "next/app";
import { useRouter } from "next/router";
import { Inter, Outfit } from "next/font/google";
import { Toaster } from "react-hot-toast";
import queryClient from "@/libs/react-query/client";
import SessionWatcher from "@/components/commons/SessionWatcher";
import ErrorBoundary from "@/components/commons/ErrorBoundary";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export default function App({ Component, pageProps: {session, ...pageProps} }: AppProps) {
  const router = useRouter();
  return (
    <SessionProvider session={session}>
    <QueryClientProvider client={queryClient}>
  <NextUIProvider navigate={router.push}>
    {/* Variabel font di :root supaya ikut terpakai di portal (modal, dropdown, toast). */}
    <style jsx global>{`
      :root {
        --font-sans: ${inter.style.fontFamily};
        --font-display: ${outfit.style.fontFamily};
      }
    `}</style>
    <SessionWatcher />
    <main className="font-sans">
    {/* key per rute (bukan asPath): pindah halaman mereset error, ganti query/filter tidak me-remount. */}
    <ErrorBoundary key={router.pathname}>
    <Component {...pageProps} />
    </ErrorBoundary>
    </main>
    <Toaster
      position="top-center"
      toastOptions={{
        className: "!rounded-xl !border-2 !border-ink !font-sans !text-sm !text-ink !shadow-hard-sm",
      }}
    />
  </NextUIProvider> 
    </QueryClientProvider>
    </SessionProvider>
  )
}
