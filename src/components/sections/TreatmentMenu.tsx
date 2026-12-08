"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Clock, Sparkles } from "lucide-react";
import { treatments, COMMON_CONCERNS } from "@/data/treatments";
import { useBooking } from "@/context/BookingContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

export function TreatmentMenu() {
  const { openBooking } = useBooking();

  const skinTreatments = treatments.filter(
    (t) => t.category === "Facials & Peels"
  );
  const hairTreatments = treatments.filter(
    (t) => t.category === "Hair & Skin Rejuvenation"
  );
  const laserTreatments = treatments.filter(
    (t) => t.category === "Hair Reduction & Injectables"
  );

  const [activeSkinId, setActiveSkinId] = useState(skinTreatments[0].id);
  const skinSpotlight =
    skinTreatments.find((t) => t.id === activeSkinId) ?? skinTreatments[0];

  const hairSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: hairSectionRef,
    offset: ["start start", "end end"],
  });
  const hairSliderX = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"]);

  const hairImages = [
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=1000&q=85",
    "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1000&q=85",
  ];

  return (
    <div id="treatments">
      {/* 01 · FACIALS & PEELS — Warm Sand-Tinted Luxury Canvas, Editorial Photo Arch + Numbered Dossier */}
      <section className="bg-sand/35 py-20 lg:py-28 border-t border-border-warm">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left: Section Header + Numbered Dossier Rows */}
            <div className="lg:col-span-7">
              <SectionHeader
                eyebrow="01 · FACIALS & PEELS"
                title="Clinical Facials & Brightening Peels"
                subtitle="Targeted protocols for dull skin, uneven tone, and general skin & aesthetic care—calibrated to your skin barrier."
                className="mb-6"
              />
              <div className="mb-10 flex flex-wrap gap-2">
                {COMMON_CONCERNS.map((concern) => (
                  <span
                    key={concern}
                    className="rounded-full border border-border-warm bg-cream/80 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-muted-ink"
                  >
                    {concern}
                  </span>
                ))}
              </div>
              <div className="divide-y divide-border-warm border-t border-b border-border-warm">
              {skinTreatments.map((t, idx) => {
                const isSelected = skinSpotlight.id === t.id;
                return (
                  <div
                    key={t.id}
                    onMouseEnter={() => setActiveSkinId(t.id)}
                    onClick={() => setActiveSkinId(t.id)}
                    className={`group py-8 px-6 transition-colors duration-300 cursor-pointer ${
                      isSelected ? "bg-cream/90" : "hover:bg-cream/50"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-5">
                        <span className="font-serif text-2xl text-taupe-dark pt-0.5">
                          0{idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2.5 mb-1">
                            <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                              {t.modality}
                            </span>
                            <span className="text-border-warm">•</span>
                            <span className="text-[11px] text-muted-ink">
                              {t.duration}
                            </span>
                          </div>
                          <h4 className="font-serif text-2xl text-charcoal group-hover:text-taupe-dark transition-colors">
                            {t.title}
                          </h4>
                          <p className="mt-2 text-sm text-muted-ink leading-[1.65]">
                            {t.summary}
                          </p>
                        </div>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pl-9 sm:pl-0 shrink-0">
                        <span className="font-serif text-lg sm:text-xl text-charcoal text-right">
                          {t.priceLabel}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openBooking(t.id);
                          }}
                          className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark cursor-pointer"
                        >
                          Book
                          <ArrowRight className="h-3 w-3" strokeWidth={1.25} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>

            {/* Right: Sticky Arched Photo Spotlight */}
            <div className="lg:col-span-5 lg:sticky lg:top-28">
              <motion.div
                key={skinSpotlight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: LUXURY_EASE }}
                className="bg-cream border border-taupe/35 rounded-t-[190px] rounded-b-3xl p-6 sm:p-8 shadow-sm"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[170px] rounded-b-xl bg-beige mb-6">
                  <Image
                    src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=900&q=85"
                    alt={skinSpotlight.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-beige px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark border border-border-warm">
                    <Sparkles className="h-3 w-3 text-taupe" strokeWidth={1.25} />
                    {skinSpotlight.category}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal">
                    <Clock className="h-3.5 w-3.5 text-taupe" strokeWidth={1.25} />
                    {skinSpotlight.duration}
                  </span>
                </div>
                <h3 className="font-serif text-3xl font-normal text-charcoal leading-tight">
                  {skinSpotlight.title}
                </h3>
                <p className="mt-3 text-sm text-muted-ink leading-[1.7]">
                  {skinSpotlight.summary}
                </p>
                <div className="mt-5 pt-4 border-t border-border-warm space-y-2 text-xs">
                  <p className="text-charcoal">
                    <span className="uppercase tracking-[0.12em] text-taupe-dark font-medium mr-2">
                      Modality:
                    </span>
                    {skinSpotlight.modality}
                  </p>
                  <p className="text-charcoal">
                    <span className="uppercase tracking-[0.12em] text-taupe-dark font-medium mr-2">
                      Results:
                    </span>
                    {skinSpotlight.targetResults}
                  </p>
                </div>
                <div className="mt-7 flex items-center justify-between pt-4 border-t border-border-warm">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.14em] text-muted-ink">
                      Session Fee
                    </span>
                    <span className="font-serif text-xl text-charcoal">
                      {skinSpotlight.priceLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBooking(skinSpotlight.id)}
                    className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-6 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
                  >
                    Book Protocol
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · HAIR & SKIN REJUVENATION — Deep Brown Luxury Surface, Sticky Scroll-Driven Horizontal Slider */}
      <div ref={hairSectionRef} className="relative h-[260vh] bg-deep-brown">
        <section className="sticky top-0 h-screen flex flex-col justify-center bg-deep-brown text-cream overflow-hidden py-12">
          <div className="mx-auto w-full max-w-7xl px-6 lg:px-10">
            <div className="max-w-2xl mb-10">
              <div className="flex items-center gap-3 mb-3">
                <span className="h-px w-8 bg-taupe" />
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe">
                  02 · HAIR &amp; SKIN REJUVENATION
                </p>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-normal tracking-[-0.02em] text-beige leading-[1.15]">
                Regenerative Hair &amp; Dermal Protocols
              </h2>
              <p className="mt-3 text-sm sm:text-base text-taupe-light leading-[1.65]">
                PRP, GFC, microneedling with PDRN, and MDA body polishing—supporting
                postpartum hair loss recovery, dull skin, and total rejuvenation.
              </p>
            </div>
          </div>

          {/* Horizontal Scroll-Linked Slider Track */}
          <motion.div
            style={{ x: hairSliderX }}
            className="flex gap-6 lg:gap-8 px-6 lg:px-10 w-max"
          >
          {hairTreatments.map((t, idx) => (
            <div
              key={t.id}
              className="w-[82vw] sm:w-[420px] lg:w-[460px] shrink-0 bg-espresso border border-taupe/30 rounded-t-[180px] rounded-b-3xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 hover:border-taupe/60"
            >
              <div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[160px] rounded-b-xl bg-deep-brown mb-6">
                  <Image
                    src={hairImages[idx % hairImages.length]}
                    alt={t.title}
                    fill
                    sizes="(max-width: 640px) 82vw, 460px"
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>

                <div className="flex items-center justify-between gap-4 mb-4">
                  <span className="rounded-full bg-deep-brown px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe border border-taupe/30">
                    {t.duration}
                  </span>
                  <span className="font-serif text-lg text-beige">
                    {t.priceLabel}
                  </span>
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-beige">
                  {t.title}
                </h3>
                <p className="mt-3 text-sm text-taupe-light leading-[1.7]">
                  {t.summary}
                </p>
                <div className="mt-6 pt-5 border-t border-taupe/20 space-y-2 text-xs text-taupe-light">
                  <p>
                    <span className="uppercase tracking-[0.12em] text-taupe mr-2">
                      Modality:
                    </span>
                    {t.modality}
                  </p>
                  <p>
                    <span className="uppercase tracking-[0.12em] text-taupe mr-2">
                      Results:
                    </span>
                    {t.targetResults}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => openBooking(t.id)}
                  className="inline-flex items-center gap-2 rounded-full bg-taupe px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
                >
                  Book Hair Protocol
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
                </button>
              </div>
            </div>
          ))}
          </motion.div>
        </section>
      </div>

      {/* 03 · HAIR REDUCTION & INJECTABLES — Warm Beige Surface, Sleek Horizontal Pill-Ended Ribbons */}
      <section className="bg-beige py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <SectionHeader
            eyebrow="03 · HAIR REDUCTION & INJECTABLES"
            title="Laser Hair Reduction &amp; Precision Injectables"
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
    </div>
  );
}
