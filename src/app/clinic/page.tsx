"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, MapPin, Clock, ShieldCheck } from "lucide-react";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { useBooking } from "@/context/BookingContext";

const sanctuaryFeatures = [
  {
    title: "3D Multispectral Diagnostic Suite",
    description:
      "Every consultation begins with sub-dermal UV, vascular, and follicular imaging to map cellular health with objective precision.",
  },
  {
    title: "Private Acoustic Treatment Suites",
    description:
      "Sound-insulated suites designed with warm travertine, diffused daylight, and medical-grade HEPA air filtration.",
  },
  {
    title: "Discreet Concierge Arrival",
    description:
      "Private elevator access and staggered scheduling ensure complete confidentiality from arrival through post-care.",
  },
];

export default function ClinicPage() {
  const { openBooking } = useBooking();

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <Header />
      <main className="flex-1">
        {/* Hero Banner */}
        <section className="bg-cream py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6">
              <SectionHeader
                eyebrow="OUR CLINIC · MADISON AVENUE"
                title="An Architectural Sanctuary for Cellular Longevity"
                subtitle="Designed in collaboration with European clinical architects, our Madison Avenue flagship pairs hospital-grade sterility with quiet residential warmth."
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
                    alt="DERMELLE Madison Avenue clinical sanctuary interior"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sanctuary Features */}
        <section className="bg-beige py-20 lg:py-24 border-t border-b border-border-warm">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {sanctuaryFeatures.map((item, idx) => (
                <div
                  key={item.title}
                  className="bg-cream border border-border-warm rounded-3xl p-8"
                >
                  <span className="font-serif text-2xl text-taupe-dark">
                    0{idx + 1}
                  </span>
                  <h2 className="mt-3 font-serif text-2xl text-charcoal">
                    {item.title}
                  </h2>
                  <p className="mt-3 text-sm text-muted-ink leading-[1.65]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Location & Hours */}
        <section className="bg-cream py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-start gap-4">
              <MapPin className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Flagship Address
                </p>
                <p className="mt-1 text-sm text-charcoal">
                  742 Madison Avenue, Suite 4B
                  <br />
                  New York, NY 10065
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Clock className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Clinic Hours
                </p>
                <p className="mt-1 text-sm text-charcoal">
                  Monday – Saturday
                  <br />
                  09:00 – 19:00 EST
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <ShieldCheck className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Accreditation
                </p>
                <p className="mt-1 text-sm text-charcoal">
                  Board-Certified Dermatology
                  <br />
                  FDA-Cleared Technologies
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
