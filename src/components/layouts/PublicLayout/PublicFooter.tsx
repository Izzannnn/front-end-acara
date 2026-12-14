import Link from "next/link";
import Logo from "@/components/commons/Logo";
import environment from "@/config/environment";

const LINKS = [
    { label: "Event", href: "/home" },
    { label: "Panduan", href: "/panduan" },
    { label: "FAQ", href: "/faq" },
    { label: "Syarat & Ketentuan", href: "/syarat-ketentuan" },
    { label: "Kebijakan Privasi", href: "/kebijakan-privasi" },
];

const PublicFooter = () => (
    <footer className="mt-16 border-t-2 border-ink/10 bg-sand">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-6 py-10 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
                <Logo />
                <p className="text-sm text-[#6F6256]">Tiket acara musik, resmi dan aman.</p>
            </div>
            <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                {LINKS.map((link) => (
                    <Link key={link.href} href={link.href} className="text-ink hover:text-brand">
                        {link.label}
                    </Link>
                ))}
                {environment.CONTACT_EMAIL && (
                    <a href={`mailto:${environment.CONTACT_EMAIL}`} className="text-ink hover:text-brand">
                        Kontak
                    </a>
                )}
            </nav>
        </div>
        <p className="border-t border-ink/10 py-4 text-center text-xs text-[#8A7D70]">
            © {new Date().getFullYear()} TixLy
        </p>
    </footer>
);

export default PublicFooter;
