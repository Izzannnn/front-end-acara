// Gambar dari data (acara, artis, avatar, logo) hanya dimuat dari Cloudinary. URL lain diganti placeholder.
export const isCloudinaryUrl = (src?: string | null): src is string =>
    typeof src === "string" && src.startsWith("https://res.cloudinary.com/");
