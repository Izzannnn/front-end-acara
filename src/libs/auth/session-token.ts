import { getSession } from "next-auth/react";
import { SessionExtended } from "@/types/Auth";

// Token dibaca dari sesi NextAuth dan disimpan sebentar supaya tidak ada fetch /api/auth/session di tiap request.
// Dibersihkan saat login, logout, 401, dan pergantian user (lihat resetClientState).
const TTL_MS = 30_000;

let cached: { token: string | null; at: number } | null = null;
let pending: Promise<string | null> | null = null;
let generation = 0;

export const getAccessToken = async (): Promise<string | null> => {
    if (cached && Date.now() - cached.at < TTL_MS) return cached.token;
    if (pending) return pending;

    const myGeneration = generation;
    pending = getSession()
        .then((session) => {
            const token = (session as SessionExtended | null)?.accessToken ?? null;
            // Hasil dari sebelum clear (mis. sesi akun lama) tidak disimpan.
            if (myGeneration === generation) cached = { token, at: Date.now() };
            return token;
        })
        .finally(() => {
            if (myGeneration === generation) pending = null;
        });
    return pending;
};

export const clearAccessToken = () => {
    generation += 1;
    cached = null;
    pending = null;
};
