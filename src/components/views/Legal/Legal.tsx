import environment from "@/config/environment";

export interface LegalSection {
    heading: string;
    items: string[];
}

interface PropTypes {
    title: string;
    updated: string;
    intro: string;
    sections: LegalSection[];
}

// Dokumen statis (S&K, Kebijakan Privasi). Isi berupa teks biasa, tanpa HTML.
const Legal = ({ title, updated, intro, sections }: PropTypes) => (
    <article className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-[#8A7D70]">Terakhir diperbarui {updated}</p>
        <p className="mt-4 text-[#5C5045]">{intro}</p>
        <nav aria-label="Daftar isi" className="mt-6 rounded-2xl border-2 border-ink/15 bg-white p-4">
            <ol className="list-decimal space-y-1 pl-5 text-sm">
                {sections.map((s, i) => <li key={s.heading}><a href={`#bagian-${i + 1}`} className="hover:text-brand">{s.heading}</a></li>)}
            </ol>
        </nav>
        {sections.map((s, i) => (
            <section key={s.heading} id={`bagian-${i + 1}`} className="mt-8 scroll-mt-24">
                <h2 className="font-display text-xl font-bold">{i + 1}. {s.heading}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-[#3F362E]">
                    {s.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
            </section>
        ))}
        <p className="mt-10 rounded-2xl bg-sand p-4 text-sm">
            Pertanyaan tentang dokumen ini:{" "}
            {environment.CONTACT_EMAIL
                ? <a href={`mailto:${environment.CONTACT_EMAIL}`} className="font-semibold underline hover:text-brand">{environment.CONTACT_EMAIL}</a>
                : "hubungi admin TixLy."}
        </p>
    </article>
);

export default Legal;
