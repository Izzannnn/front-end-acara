import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import toast from "react-hot-toast";
import UserAvatar from "@/components/commons/UserAvatar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ErrorState from "@/components/ui/ErrorState";
import Input from "@/components/ui/Input";
import Skeleton from "@/components/ui/Skeleton";
import useMe, { meKey } from "@/hooks/useMe";
import useViewer from "@/hooks/useViewer";
import authServices from "@/services/auth.service";
import { IMe } from "@/types/Member";
import { getErrorMessage } from "@/utils/error";
import { AVATAR_TYPES, avatarFileError, isValidPhone, normalizePhone } from "@/utils/member";

// Sama dengan aturan backend (dan form daftar).
const passwordError = (password: string) =>
    password.length < 6 ? "Minimal 6 karakter" : !/[A-Z]/.test(password) ? "Minimal satu huruf besar" : !/\d/.test(password) ? "Minimal satu angka" : "";

const ProfileForm = ({ me }: { me: IMe }) => {
    const queryClient = useQueryClient();
    const { viewerKey } = useViewer();
    const [fullname, setFullname] = useState(me.fullname);
    const [phone, setPhone] = useState(me.phone ?? "");
    const phoneNorm = normalizePhone(phone);
    const nameError = fullname.trim() ? (fullname.trim().length > 100 ? "Maksimal 100 karakter" : "") : "Nama wajib diisi";
    const phoneError = phoneNorm && !isValidPhone(phoneNorm) ? "No. HP harus diawali 08 atau +62, 10-15 digit" : "";

    const save = useMutation({
        mutationFn: async () => (await authServices.updateProfile({ fullname: fullname.trim(), phone: phoneNorm || null })).data.data,
        onSuccess: (data) => {
            queryClient.setQueryData(meKey(viewerKey), data);
            toast.success("Profil disimpan.");
        },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal menyimpan profil.")),
    });

    return (
        <form
            noValidate
            onSubmit={(e: FormEvent) => {
                e.preventDefault();
                if (!nameError && !phoneError && !save.isPending) save.mutate();
            }}
            className="space-y-4"
        >
            <Input label="Nama lengkap" value={fullname} onValueChange={setFullname} isInvalid={Boolean(nameError)} errorMessage={nameError} maxLength={100} />
            <Input label="No. HP" type="tel" inputMode="tel" placeholder="08xxxxxxxxxx" value={phone} onValueChange={setPhone} isInvalid={Boolean(phoneError)} errorMessage={phoneError} description="Boleh dikosongkan." />
            <Input label="Email" value={me.email} isReadOnly description="Email tidak bisa diubah." />
            <Input label="Username" value={me.username} isReadOnly />
            <Button type="submit" isLoading={save.isPending} isDisabled={Boolean(nameError || phoneError) || save.isPending}>Simpan Profil</Button>
        </form>
    );
};

const AvatarForm = ({ me }: { me: IMe }) => {
    const queryClient = useQueryClient();
    const { viewerKey } = useViewer();
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (!file) return setPreview("");
        const url = URL.createObjectURL(file);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [file]);

    const upload = useMutation({
        mutationFn: async (f: File) => (await authServices.updateAvatar(f)).data.data,
        onMutate: () => setError(""),
        onSuccess: (data) => {
            queryClient.setQueryData(meKey(viewerKey), data);
            setFile(null);
            toast.success("Foto profil diganti.");
        },
        onError: (err) => setError(getErrorMessage(err, "Gagal mengunggah foto.")),
    });

    return (
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-center">
            {preview
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={preview} alt="Pratinjau foto baru" className="h-24 w-24 rounded-full border-2 border-ink object-cover" />
                : <UserAvatar name={me.fullname} src={me.profilePicture} className="h-24 w-24 text-2xl" />}
            <div className="flex flex-col items-center gap-2 sm:items-start">
                <label className="cursor-pointer rounded-xl border-2 border-ink bg-white px-4 py-2 text-sm font-semibold hover:bg-sand focus-within:ring-2 focus-within:ring-brand">
                    Pilih foto
                    <input
                        type="file"
                        accept={AVATAR_TYPES.join(",")}
                        className="sr-only"
                        onChange={(e) => {
                            const f = e.target.files?.[0];
                            e.target.value = "";
                            if (!f) return;
                            const msg = avatarFileError(f);
                            setError(msg);
                            setFile(msg ? null : f);
                        }}
                    />
                </label>
                <p className="text-xs text-[#6F6256]">JPG, PNG, atau WEBP. Maksimal 4 MB.</p>
                {error && <p role="alert" className="text-xs font-medium text-danger">{error}</p>}
                {file && (
                    <div className="flex gap-2">
                        <Button size="sm" onPress={() => upload.mutate(file)} isLoading={upload.isPending} isDisabled={upload.isPending}>Unggah</Button>
                        <Button size="sm" variant="ghost" onPress={() => setFile(null)} isDisabled={upload.isPending}>Batal</Button>
                    </div>
                )}
            </div>
        </div>
    );
};

const PasswordForm = () => {
    const [form, setForm] = useState({ oldPassword: "", password: "", confirmPassword: "" });
    const [touched, setTouched] = useState(false);
    const newError = form.password ? passwordError(form.password) : "Password baru wajib diisi";
    const confirmError = form.confirmPassword !== form.password ? "Konfirmasi password tidak sama" : "";
    const oldError = form.oldPassword ? "" : "Password lama wajib diisi";
    const invalid = Boolean(oldError || newError || confirmError);

    const change = useMutation({
        mutationFn: () => authServices.changePassword(form),
        onSuccess: () => {
            setForm({ oldPassword: "", password: "", confirmPassword: "" });
            setTouched(false);
            toast.success("Password diganti.");
        },
        onError: (error) => toast.error(getErrorMessage(error, "Gagal mengganti password.")),
    });
    const field = (key: keyof typeof form) => ({
        type: "password",
        value: form[key],
        onValueChange: (v: string) => setForm((f) => ({ ...f, [key]: v })),
        autoComplete: key === "oldPassword" ? "current-password" : "new-password",
    });

    return (
        <form
            noValidate
            onSubmit={(e: FormEvent) => {
                e.preventDefault();
                setTouched(true);
                if (!invalid && !change.isPending) change.mutate();
            }}
            className="space-y-4"
        >
            <Input label="Password lama" {...field("oldPassword")} isInvalid={touched && Boolean(oldError)} errorMessage={oldError} />
            <Input label="Password baru" {...field("password")} isInvalid={touched && Boolean(newError)} errorMessage={newError} description="Minimal 6 karakter, ada huruf besar dan angka." />
            <Input label="Ulangi password baru" {...field("confirmPassword")} isInvalid={touched && Boolean(confirmError)} errorMessage={confirmError} />
            <Button type="submit" variant="secondary" isLoading={change.isPending} isDisabled={change.isPending}>Ganti Password</Button>
        </form>
    );
};

const Profile = () => {
    const me = useMe();
    if (me.isError) return <ErrorState message={getErrorMessage(me.error, "Gagal memuat profil.")} onRetry={() => void me.refetch()} />;
    if (!me.data) return <div className="mx-auto max-w-2xl space-y-4"><Skeleton className="h-32" /><Skeleton className="h-80" /></div>;

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <h1 className="font-display text-3xl font-extrabold tracking-tight">Profil</h1>
            <Card className="p-5"><AvatarForm me={me.data} /></Card>
            <Card className="flex items-center justify-between gap-4 p-5">
                <div>
                    <p className="text-sm text-[#6F6256]">Saldo poin</p>
                    <p className="font-display text-2xl font-extrabold">{me.data.points.toLocaleString("id-ID")}</p>
                </div>
                <Button as={Link} href="/rewards" variant="secondary" size="sm">Lihat Rewards</Button>
            </Card>
            <Card className="p-5">
                <h2 className="mb-4 font-display text-lg font-bold">Data diri</h2>
                <ProfileForm key={me.data._id} me={me.data} />
            </Card>
            <Card id="password" className="scroll-mt-24 p-5">
                <h2 className="mb-4 font-display text-lg font-bold">Ganti password</h2>
                <PasswordForm />
            </Card>
        </div>
    );
};

export default Profile;
export { AvatarForm, PasswordForm, ProfileForm };
