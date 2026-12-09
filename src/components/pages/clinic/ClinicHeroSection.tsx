"use client";

import React, { useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight, MapPin } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Our Clinic hero: "Step inside"
 * ------------------------------------------------------------------
 *  - an oversized three-line headline rises out of masks
 *  - below it, a wide leaf-shaped panorama of the clinic starts small
 *    and grows to full width as you scroll, with the photo easing back
 *    from a zoom, so it feels like walking through the door
 *  - a rotating location badge links to /contact
 *  - a smaller second photo overlaps the corner and drifts at its own
 *    speed for depth
 */

const LEAF =
  "rounded-tl-[220px] rounded-br-[220px] rounded-tr-3xl rounded-bl-3xl";
const LEAF_SMALL_MIRROR =
  "rounded-tr-[100px] rounded-bl-[100px] rounded-tl-2xl rounded-br-2xl";

function MaskLine({
  children,
  delay,
}: {
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <span className="block overflow-hidden pb-[0.12em]">
      <motion.span
        className="block"
        initial={{ y: "115%" }}
        animate={{ y: 0 }}
        transition={{ duration: 1.1, delay, ease: LUXURY_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Rotating circular text that links to the contact page */
function LocationBadge() {
  const pathId = useId();
  const reduce = useReducedMotion();

  return (
    <Link
      href="/contact"
      aria-label="Directions and contact"
      className="group relative flex h-28 w-28 items-center justify-center rounded-full bg-deep-brown text-cream shadow-2xl transition-transform duration-500 hover:scale-105 sm:h-32 sm:w-32"
    >
      <motion.svg
        viewBox="0 0 120 120"
        className="absolute inset-0 h-full w-full"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 24, ease: "linear", repeat: Infinity }}
        aria-hidden="true"
      >
        <defs>
          <path
            id={pathId}
            d="M 60,60 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
          />
        </defs>
        <text fill="currentColor" fontSize="9.5" letterSpacing="2">
          <textPath href={`#${pathId}`} textLength="262" lengthAdjust="spacing">
            Pannipitiya Road ✦ Thalawathugoda ✦
          </textPath>
        </text>
      </motion.svg>
      <MapPin
        className="relative h-5 w-5 text-sand transition-transform duration-500 group-hover:-translate-y-0.5"
        strokeWidth={1.25}
      />
    </Link>
  );
}

export function ClinicHeroSection() {
  const { openBooking } = useBooking();
  const reduce = useReducedMotion();

  // Main panorama grows into place
  const panoRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: panoRef,
    offset: ["start end", "center center"],
  });
  const frameScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.78, 1]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.3, 1]);

  // Inset photo drifts independently
  const { scrollYProgress: driftProgress } = useScroll({
    target: panoRef,
    offset: ["start end", "end start"],
  });
  const insetY = useTransform(driftProgress, [0, 1], [reduce ? 0 : 70, reduce ? 0 : -70]);

  return (
    <section className="relative overflow-hidden bg-cream pb-24 pt-16 lg:pb-32 lg:pt-24">
      {/* Soft champagne glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-20 h-[34rem] w-[34rem] rounded-full bg-sand/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1520px] px-6 lg:px-10">
        {/* Headline row */}
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.1, ease: LUXURY_EASE }}
              className="mb-6 flex items-center gap-3 text-sm tracking-wide text-taupe-dark"
            >
              <span className="h-px w-10 bg-taupe" />
              Our clinic · Thalawathugoda
            </motion.p>

            <h1 className="font-serif text-[clamp(2.6rem,6.2vw,6rem)] font-light leading-[1.01] tracking-[-0.03em] text-charcoal">
              <MaskLine delay={0.2}>An architectural</MaskLine>
              <MaskLine delay={0.34}>sanctuary for</MaskLine>
              <MaskLine delay={0.48}>
                <span className="italic text-taupe-dark">cellular longevity.</span>
              </MaskLine>
            </h1>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.8, ease: LUXURY_EASE }}
            className="lg:col-span-4 lg:pb-3"
          >
            <p className="max-w-md text-sm leading-[1.8] text-muted-ink sm:text-base">
              Located on Pannipitiya Road in Thalawathugoda, DERMELLE pairs
              clinical-grade dermatological sterility with quiet, restorative
              warmth, designed so every visit feels unhurried and deeply
              personal.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => openBooking()}
                className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full bg-deep-brown px-7 py-3.5 text-sm font-medium tracking-wide text-cream"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -translate-x-full bg-taupe-dark transition-transform duration-500 ease-out group-hover:translate-x-0"
                />
                <span className="relative">Schedule private visit</span>
                <ArrowRight
                  className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={1.25}
                />
              </button>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-beige/60 px-6 py-3.5 text-sm font-medium tracking-wide text-charcoal transition-colors duration-300 hover:border-charcoal/40"
              >
                <MapPin
                  className="h-4 w-4 text-taupe-dark"
                  strokeWidth={1.25}
                />
                Directions and contact
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Panorama */}
        <div ref={panoRef} className="relative mt-16 lg:mt-24">
          <motion.div
            style={{ scale: frameScale, transformOrigin: "center top" }}
            className={`relative aspect-[4/3] w-full overflow-hidden border border-taupe/40 bg-beige sm:aspect-[16/10] lg:aspect-[21/10] ${LEAF}`}
          >
            <motion.div style={{ scale: photoScale }} className="absolute inset-0">
              <Image
                src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=2000&q=85"
                alt="DERMELLE Thalawathugoda clinical sanctuary interior"
                fill
                priority
                sizes="(max-width: 1520px) 100vw, 1520px"
                className="object-cover"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-deep-brown/60 via-transparent to-transparent"
            />

            <div className="absolute bottom-5 left-5 flex flex-col gap-1 rounded-3xl border border-cream/30 bg-cream/90 px-6 py-3.5 backdrop-blur-md sm:bottom-8 sm:left-8 sm:flex-row sm:items-center sm:gap-5 sm:rounded-full lg:bottom-10 lg:left-14">
              <span className="font-serif text-base text-charcoal sm:text-lg">
                Thalawathugoda Flagship
              </span>
              <span className="text-xs tracking-wide text-taupe-dark">
                Mon – Sat · 09:00 – 19:00
              </span>
            </div>
          </motion.div>

          {/* Rotating badge straddling the top-right edge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 1.2, ease: LUXURY_EASE }}
            className="absolute -top-14 right-4 z-10 sm:right-10 lg:right-20"
          >
            <LocationBadge />
          </motion.div>

          {/* Overlapping inset photo with its own drift */}
          <motion.div
            style={{ y: insetY }}
            className="absolute -bottom-12 right-6 z-10 hidden w-[30%] sm:block lg:right-16 lg:w-[19%]"
          >
            <div
              className={`relative aspect-[3/4] w-full overflow-hidden border-[6px] border-cream bg-beige shadow-2xl ${LEAF_SMALL_MIRROR}`}
            >
              <Image
                src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=700&q=85"
                alt="Treatment room at DERMELLE"
                fill
                sizes="(max-width: 1024px) 30vw, 19vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}