import { LandingAbout, LandingBlog, LandingContact } from "./landing-sections";
import { LandingCertifications } from "./landing-certifications";
import { LandingDemo } from "./landing-demo";
import { LandingEnterprise } from "./landing-enterprise";
import { LandingFeatures } from "./landing-features";
import { LandingFooter } from "./landing-footer";
import { LandingHero } from "./landing-hero";
import { LandingMarketplace } from "./landing-marketplace";
import { LandingNavbar } from "./landing-navbar";
import { LandingPricing } from "./landing-pricing";
import { LandingSocialProof } from "./landing-social-proof";

export function LandingPage() {
  return (
    <>
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingDemo />
        <LandingCertifications />
        <LandingMarketplace />
        <LandingPricing />
        <LandingEnterprise />
        <LandingSocialProof />
        <LandingAbout />
        <LandingBlog />
        <LandingContact />
      </main>
      <LandingFooter />
    </>
  );
}
