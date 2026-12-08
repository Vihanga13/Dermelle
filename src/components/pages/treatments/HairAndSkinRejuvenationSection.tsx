"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { treatments } from "@/data/treatments";
import { useBooking } from "@/context/BookingContext";

const hairImages = [
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1000&q=85",
];

export function HairAndSkinRejuvenationSection() {
  const { openBooking } = useBooking();
  const hairTreatments = treatments.filter(
    (t) => t.category === "Hair & Skin Rejuvenation"
  );

  const hairSectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: hairSectionRef,
    offset: ["start start", "end end"],
  });
  const hairSliderX = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"]);

  return (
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
  );
}
