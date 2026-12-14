import PublicLayout from "@/components/layouts/PublicLayout";
import Legal from "@/components/views/Legal";
import { LEGAL_UPDATED, TERMS_INTRO, TERMS } from "@/components/views/Legal/content";

const SyaratPage = () => (
    <PublicLayout title="TixLy | Syarat dan Ketentuan" description="Syarat pembelian tiket, pembayaran, e-ticket, poin, dan kebijakan refund TixLy.">
        <Legal title="Syarat dan Ketentuan" updated={LEGAL_UPDATED} intro={TERMS_INTRO} sections={TERMS} />
    </PublicLayout>
);

export default SyaratPage;
