import { MotionConfig } from "framer-motion";

import PageHead from "@/components/commons/PageHead";
import { cn } from "@/utils/cn";

import LandingAudience from "./LandingAudience";
import LandingCommunity from "./LandingCommunity";
import LandingCta from "./LandingCta";
import LandingEvents from "./LandingEvents";
import LandingFeatures from "./LandingFeatures";
import LandingFooter from "./LandingFooter";
import { CustomCursor, KineticBand, ScrollProgress } from "./LandingFx";
import LandingGuide from "./LandingGuide";
import LandingHero from "./LandingHero";
import LandingNavbar from "./LandingNavbar";
import LandingOrganizer from "./LandingOrganizer";
import LandingPartners from "./LandingPartners";
import { Reveal } from "./LandingUI";

const Landing = () => {
  return (
    <>
      <PageHead
        title="TixLy | Temukan Event & Pesan Tiket Online"
        description="Jelajahi festival, konser, pertunjukan, dan acara komunitas pilihan. Pesan tiket resmi dengan pembayaran aman dan e-ticket langsung di TixLy."
      />

      <MotionConfig reducedMotion="user">
        <div
          className={cn(
            // Outfit dimuat global di _app (--font-display); landing memakainya untuk judul & isi.
            "landing-root font-display min-h-screen bg-cream text-ink",
          )}
        >
          <ScrollProgress />
          <CustomCursor />
          <LandingNavbar />
          <main>
            <LandingHero />
            <LandingPartners />
            <LandingAudience />
            <Reveal>
              <LandingCommunity />
            </Reveal>
            <LandingEvents />
            <Reveal>
              <LandingFeatures />
            </Reveal>
            <KineticBand />
            <LandingGuide />
            <Reveal>
              <LandingCta />
            </Reveal>
            <LandingOrganizer />
          </main>
          <LandingFooter />
        </div>
      </MotionConfig>
    </>
  );
};

export default Landing;
