"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { treatments } from "@/data/treatments";
import { useBooking } from "@/context/BookingContext";
import { SectionHeader } from "@/components/ui/SectionHeader";

export function HairReductionAndInjectablesSection() {
  const { openBooking } = useBooking();
  const laserTreatments = treatments.filter(
    (t) => t.category === "Hair Reduction & Injectables"
  );

  return (
    <section className="bg-beige py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeader
          eyebrow="03 · HAIR REDUCTION & INJECTABLES"
          title="Laser Hair Reduction & Precision Injectables"
          subtitle="Underarm and body laser hair reduction, Botox, and lipolytic injections tailored to your aesthetic goals."
          className="mb-12"
        />

        <div className="space-y-5">
          {laserTreatments.map((t) => (
            <div
              key={t.id}
              className="bg-cream border border-border-warm rounded-2xl lg:rounded-full px-7 py-6 lg:px-10 lg:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-colors duration-300 hover:border-taupe"
            >
              <div className="lg:max-w-xl">
                <div className="flex items-center gap-3 mb-1.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    {t.modality}
                  </span>
                  <span className="text-border-warm">•</span>
                  <span className="text-xs text-muted-ink">{t.duration}</span>
                </div>
                <h3 className="font-serif text-2xl font-normal text-charcoal">
                  {t.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-ink">{t.summary}</p>
              </div>

              <div className="flex items-center justify-between lg:justify-end gap-6 shrink-0">
                <span className="font-serif text-lg text-charcoal">
                  {t.priceLabel}
                </span>
                <button
                  type="button"
                  onClick={() => openBooking(t.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
                >
                  Book
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
