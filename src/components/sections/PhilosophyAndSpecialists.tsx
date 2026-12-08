"use client";

import React from "react";
import Image from "next/image";
import { Microscope, Sparkles, ShieldCheck } from "lucide-react";
import { clinicalPillars } from "@/data/clinic";
import { specialists } from "@/data/specialists";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  StaggerContainer,
  StaggerItem,
  FadeUp,
} from "@/components/ui/MotionPrimitives";

const pillarIcons = {
  microscope: Microscope,
  sparkles: Sparkles,
  shield: ShieldCheck,
};

export function PhilosophyAndSpecialists() {
  return (
    <section id="approach" className="bg-beige py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Top Half: Clinical Pillars */}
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

        {/* Bottom Half: Medical Specialists */}
        <div id="specialists" className="pt-16 lg:pt-20">
          <FadeUp>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark mb-3">
              MEDICAL BOARD
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.02em] text-charcoal mb-12">
              Led by Board-Certified Specialists
            </h2>
          </FadeUp>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {specialists.map((specialist) => (
              <StaggerItem key={specialist.id}>
                <article className="bg-cream border border-border-warm rounded-t-[180px] rounded-b-3xl overflow-hidden h-full flex flex-col p-4 pb-7 transition-colors duration-300 hover:border-taupe">
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[165px] bg-sand/30">
                    <Image
                      src={specialist.image}
                      alt={specialist.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </div>
                  <div className="px-3 pt-6 flex-1 flex flex-col justify-between">
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                        {specialist.credentials}
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-normal text-charcoal">
                        {specialist.name}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-muted-ink">
                        {specialist.role}
                      </p>
                      <p className="mt-4 text-sm text-muted-ink leading-[1.65]">
                        {specialist.bio}
                      </p>
                    </div>
                    <p className="mt-5 pt-4 border-t border-border-warm text-[11px] uppercase tracking-[0.12em] text-charcoal">
                      {specialist.specialty}
                    </p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
