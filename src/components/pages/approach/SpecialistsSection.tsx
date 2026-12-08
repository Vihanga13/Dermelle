"use client";

import React from "react";
import Image from "next/image";
import { specialists } from "@/data/specialists";
import {
  StaggerContainer,
  StaggerItem,
  FadeUp,
} from "@/components/ui/MotionPrimitives";

export function SpecialistsSection() {
  return (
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
  );
}
