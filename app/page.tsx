// ============================================================
// Credora — Landing Page (Home)
// ============================================================

import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";
import { HowItWorks } from "@/components/how-it-works";
import { CredentialPreviewCard } from "@/components/credential-preview-card";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeatureCards />
      <HowItWorks />
      <CredentialPreviewCard />
    </>
  );
}
