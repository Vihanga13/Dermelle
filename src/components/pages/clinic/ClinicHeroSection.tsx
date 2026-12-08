"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useBooking } from "@/context/BookingContext";

export function ClinicHeroSection() {
  const { openBooking } = useBooking();

  return (
    <section className="bg-cream py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6">
          <SectionHeader
            eyebrow="OUR CLINIC · THALAWATHUGODA"
            title="An Architectural Sanctuary for Cellular Longevity"
            subtitle="Designed in collaboration with clinical architects, our Thalawathugoda flagship pairs hospital-grade sterility with quiet residential warmth."
          />
          <div className="mt-8 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => openBooking()}
              className="inline-flex items-center gap-2 rounded-full bg-deep-brown px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] text-cream hover:bg-taupe-dark transition-colors cursor-pointer"
            >
              Schedule Private Visit
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.25} />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="bg-beige p-5 border border-border-warm rounded-t-[180px] rounded-b-3xl">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[165px] rounded-b-2xl">
              <Image
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=85"
                alt="DERMELLE Thalawathugoda clinical sanctuary interior"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
