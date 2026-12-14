import { QueryClient } from "@tanstack/react-query";

// Satu instance agar bisa dibersihkan dari luar React (logout, 401 global).
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: false,
            // Data dianggap segar 30 detik: pindah halaman tidak memicu request ulang. Mutasi tetap meng-invalidate.
            staleTime: 30_000,
        },
    },
});

export default queryClient;
