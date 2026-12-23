import type { Metadata } from "next";
import { HeroSection } from "@/components/public/hero-section";
import { ProductPreviewShowcase } from "@/components/public/product-preview-showcase";
import { InfrastructureSection } from "@/components/public/infrastructure-section";
import { AiIntelligenceSection } from "@/components/public/ai-intelligence-section";
import { RoleWorkflowTabs } from "@/components/public/role-workflow-tabs";
import { LifecycleStepper } from "@/components/public/lifecycle-stepper";
import { BenefitsGrid } from "@/components/public/benefits-grid";
import { CtaBanner } from "@/components/public/cta-banner";

export const metadata: Metadata = {
  title: "Civora — Intelligent Campus Operations Platform",
  description:
    "A smarter way to manage, maintain and optimise your campus. Unified infrastructure directories, complaint triage, asset tracking, facility booking, and human-in-the-loop AI.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProductPreviewShowcase />
      <InfrastructureSection />
      <AiIntelligenceSection />
      <RoleWorkflowTabs />
      <LifecycleStepper />
      <BenefitsGrid />
      <CtaBanner />
    </>
  );
}
