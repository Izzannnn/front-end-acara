import Link from "next/link";
import Button from "@/components/ui/Button";

interface PropTypes {
    code: string;
    title: string;
    text: string;
}

const StatusPage = ({ code, title, text }: PropTypes) => (
    <div className="mx-auto flex max-w-lg flex-col items-center py-16 text-center">
        <p className="font-display text-7xl font-extrabold text-brand" aria-hidden="true">{code}</p>
        <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        <p className="mt-2 text-[#6F6256]">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button as={Link} href="/home">Cari Event</Button>
            <Button as={Link} href="/" variant="secondary">Beranda</Button>
        </div>
    </div>
);

export default StatusPage;
