import { QueryClient } from "@tanstack/react-query";

// Satu instance agar bisa dibersihkan dari luar React (logout, 401 global).
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            refetchOnWindowFocus: false,
            retry: false,
        },
    },
});

export default queryClient;
