import PublicLayout from "@/components/layouts/PublicLayout";
import Legal from "@/components/views/Legal";
import { LEGAL_UPDATED, PRIVACY_INTRO, PRIVACY } from "@/components/views/Legal/content";

const PrivasiPage = () => (
    <PublicLayout title="TixLy | Kebijakan Privasi" description="Data yang disimpan TixLy, cara memakainya, dan hakmu sebagai pengguna.">
        <Legal title="Kebijakan Privasi" updated={LEGAL_UPDATED} intro={PRIVACY_INTRO} sections={PRIVACY} />
    </PublicLayout>
);

export default PrivasiPage;
