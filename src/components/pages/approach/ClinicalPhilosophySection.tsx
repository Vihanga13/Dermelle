"use client";

import React from "react";
import { Microscope, Sparkles, ShieldCheck } from "lucide-react";
import { clinicalPillars } from "@/data/clinic";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { StaggerContainer, StaggerItem } from "@/components/ui/MotionPrimitives";

const pillarIcons = {
  microscope: Microscope,
  sparkles: Sparkles,
  shield: ShieldCheck,
};

export function ClinicalPhilosophySection() {
  return (
    <>
      <SectionHeader
        eyebrow="CLINICAL PHILOSOPHY"
        title="Rooted in Science, Delivered with Restraint"
        subtitle="We reject over-correction in favor of measurable cellular longevity—preserving natural expression and follicular vitality."
      />

      <StaggerContainer className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 pb-20 border-b border-border-warm">
        {clinicalPillars.map((pillar, index) => {
          const Icon = pillarIcons[pillar.icon];
          const num = `0${index + 1}`;
          return (
            <StaggerItem key={pillar.id}>
              <div className="group bg-cream border border-border-warm rounded-t-[140px] rounded-b-3xl p-8 sm:p-10 pt-12 h-full flex flex-col justify-between transition-all duration-300 hover:border-taupe hover:-translate-y-1">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-beige border border-border-warm text-taupe-dark">
                      <Icon className="h-5 w-5" strokeWidth={1.25} />
                    </span>
                    <span className="font-serif text-2xl text-taupe-dark/70">
                      {num}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-[1.65rem] font-normal text-charcoal mb-3">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-ink leading-[1.7]">
                    {pillar.description}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-border-warm">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    DERMELLE Standard
                  </span>
                </div>
              </div>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </>
  );
}
