import { useState } from "react";
import { FiTrash2, FiUpload } from "react-icons/fi";
import PosterImage from "@/components/commons/PosterImage";
import adminServices from "@/services/admin.service";
import { cn } from "@/utils/cn";
import { getErrorMessage } from "@/utils/error";
import { AVATAR_TYPES, avatarFileError } from "@/utils/member";

interface PropTypes {
    label: string;
    value: string | null;
    onChange: (url: string | null) => void;
    required?: boolean;
    error?: string;
    className?: string;
    aspect?: string;
}

// Admin: gambar diunggah begitu dipilih (POST /admin/upload). Gambar lama baru dihapus backend saat form disimpan.
export const useAdminUpload = () => {
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState("");
    const upload = async (file: File): Promise<string | null> => {
        const msg = avatarFileError(file);
        if (msg) {
            setError(msg);
            return null;
        }
        setError("");
        setIsUploading(true);
        try {
            return (await adminServices.upload(file)).data.data.url;
        } catch (err) {
            setError(getErrorMessage(err, "Gagal mengunggah gambar."));
            return null;
        } finally {
            setIsUploading(false);
        }
    };
    return { upload, isUploading, error, setError };
};

export const FilePicker = (props: { onFiles: (files: File[]) => void; multiple?: boolean; disabled?: boolean; children: React.ReactNode }) => (
    <label className={cn("inline-flex cursor-pointer items-center gap-2 rounded-lg border border-ink/20 bg-white px-3 py-1.5 text-sm font-medium hover:bg-sand focus-within:ring-2 focus-within:ring-brand", props.disabled && "pointer-events-none opacity-50")}>
        <FiUpload aria-hidden="true" />
        {props.children}
        <input
            type="file"
            accept={AVATAR_TYPES.join(",")}
            multiple={props.multiple}
            disabled={props.disabled}
            className="sr-only"
            onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (files.length) props.onFiles(files);
            }}
        />
    </label>
);

const ImageUpload = (props: PropTypes) => {
    const { label, value, onChange, required, error, className, aspect = "aspect-[4/3]" } = props;
    const { upload, isUploading, error: uploadError } = useAdminUpload();
    const message = uploadError || error;
    return (
        <div className={className}>
            <p className="mb-1 text-sm font-medium">{label}{required && <span className="text-danger"> *</span>}</p>
            <div className={cn("relative w-full max-w-xs overflow-hidden rounded-xl border border-dashed border-ink/30 bg-sand/40", aspect)}>
                {value ? <PosterImage src={value} alt={label} sizes="320px" /> : <span className="absolute inset-0 grid place-items-center text-xs text-[#8A7D70]">Belum ada gambar</span>}
                {isUploading && <span className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-medium">Mengunggah...</span>}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
                <FilePicker disabled={isUploading} onFiles={async ([file]) => { const url = await upload(file); if (url) onChange(url); }}>
                    {value ? "Ganti" : "Pilih gambar"}
                </FilePicker>
                {value && !required && (
                    <button type="button" onClick={() => onChange(null)} className="inline-flex items-center gap-1 text-sm text-danger hover:underline"><FiTrash2 aria-hidden="true" />Hapus</button>
                )}
            </div>
            <p className="mt-1 text-xs text-[#8A7D70]">JPG, PNG, atau WEBP. Maksimal 4 MB.</p>
            {message && <p role="alert" className="mt-1 text-xs font-medium text-danger">{message}</p>}
        </div>
    );
};

export default ImageUpload;
