"use client";

import { MotionConfig } from "framer-motion";

import { Navbar } from "@/features/marketing/components/navbar";
import { Hero } from "@/features/marketing/components/hero";
import { SocialProof } from "@/features/marketing/components/social-proof";
import { FeatureGrid } from "@/features/marketing/components/feature-grid";
import { PromptLibraryShowcase } from "@/features/marketing/components/prompt-library-showcase";
import { LibraryPreviewCta } from "@/features/marketing/components/library-preview-cta";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { Testimonials } from "@/features/marketing/components/testimonials";
import { Footer } from "@/features/marketing/components/footer";

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden bg-[#f6f8fc] font-sans text-[#0a1a2f] antialiased">
        <Navbar />
        <main>
          <Hero />
          <HowItWorks />
          <FeatureGrid />
          <PromptLibraryShowcase />
          <LibraryPreviewCta />
          <SocialProof />
          <Testimonials />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
