import type { Metadata } from "next";
import { ExecutiveHero } from "@/components/home/ExecutiveHero";
import { CapabilityBand } from "@/components/home/CapabilityBand";
import { ExperienceTimeline } from "@/components/home/ExperienceTimeline";
import { EducationSection } from "@/components/home/EducationSection";
import { CaseStudySpotlight } from "@/components/home/CaseStudySpotlight";
import { SkillProofMatrix } from "@/components/home/SkillProofMatrix";
import { ProcessTimeline } from "@/components/home/ProcessTimeline";
import { ContactCommandBar } from "@/components/home/ContactCommandBar";
import { HomeMotion } from "@/components/motion/HomeMotion";
import { MethodMarquee } from "@/components/motion/MethodMarquee";
import { CinematicPortfolioLayer } from "@/components/home/CinematicPortfolioLayer";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  return (
    <div className="editorial-home">
      <CinematicPortfolioLayer />
      <ExecutiveHero />
      <MethodMarquee />
      <CapabilityBand />
      <ExperienceTimeline />
      <CaseStudySpotlight />
      <div className="editorial-lower-sequence">
        <ProcessTimeline />
        <SkillProofMatrix />
        <EducationSection />
        <ContactCommandBar />
      </div>
      <HomeMotion />
    </div>
  );
}
