"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

const trustItems = [
  "Board-Certified Dermatologists",
  "FDA-Cleared Medical Technologies",
  "Bespoke Cellular Protocols",
];

export function HeroSection() {
  const { openBooking } = useBooking();

  return (
    <section className="relative bg-gradient-to-b from-beige via-beige to-sand/35 pt-12 pb-16 lg:pt-20 lg:pb-24 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
          {/* Left Editorial Column (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: LUXURY_EASE }}
            className="lg:col-span-7 lg:pr-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px w-8 bg-taupe" />
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
                ADVANCED AESTHETIC SKIN &amp; HAIR CLINIC
              </p>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[4.25rem] font-normal tracking-[-0.02em] text-charcoal leading-[1.06]">
              Clinical Precision, Elevated to{" "}
              <span className="italic text-taupe-dark">Quiet Luxury.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base sm:text-[1.0625rem] text-muted-ink leading-[1.7]">
              Evidence-based dermatology, cellular skin rejuvenation, and
              regenerative hair restoration protocols—delivered within a serene,
              medically led sanctuary.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openBooking()}
                className="inline-flex items-center gap-2.5 rounded-full bg-deep-brown px-8 py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-all duration-300 hover:bg-taupe-dark cursor-pointer"
              >
                Book Consultation
                <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
              </button>
              <a
                href="#treatments"
                className="inline-flex items-center justify-center rounded-full border border-border-warm bg-cream/80 px-8 py-4 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal transition-all duration-300 hover:bg-beige hover:border-taupe"
              >
                Explore Treatments
              </a>
            </div>
          </motion.div>

          {/* Right Architectural Arched Visual Frame (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, delay: 0.15, ease: LUXURY_EASE }}
            className="lg:col-span-5"
          >
            <div className="relative bg-cream p-4 sm:p-6 border border-taupe/35 rounded-t-[220px] rounded-b-3xl shadow-sm">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[200px] rounded-b-2xl bg-sand/30">
                <Image
                  src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=85"
                  alt="Serene clinical facial treatment at DERMELLE"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-full bg-cream/90 backdrop-blur-md px-4 py-2 border border-border-warm">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-charcoal">
                    <Sparkles className="h-3 w-3 text-taupe" strokeWidth={1.25} />
                    By Private Appointment
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-taupe-dark">
                    Madison Ave
                  </span>
                </div>
              </div>
              <div className="mt-4 px-2 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-muted-ink">
                <span>Zurich · New York Standards</span>
                <span className="text-taupe-dark">Est. 2019</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Minimalist Trust Bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.35, ease: LUXURY_EASE }}
          className="mt-14 lg:mt-20 border-t border-b border-border-warm py-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-0 sm:divide-x sm:divide-border-warm text-center">
            {trustItems.map((item) => (
              <div key={item} className="px-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-ink">
                  {item}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
