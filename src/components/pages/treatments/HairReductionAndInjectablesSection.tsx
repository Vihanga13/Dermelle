"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { treatments } from "@/data/treatments";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Hair reduction and injectables: "The index"
 * ------------------------------------------------------------------
 * A light, airy counterpoint to the dark hair and skin gallery above.
 *  - big editorial treatment names in a numbered index
 *  - hovering or focusing a row swaps the sticky leaf-shaped photo
 *  - other rows dim, the active row slides in and draws an underline
 *  - rows never change height, so nothing jumps under the cursor
 * The photo panel is desktop only; on mobile the list stands alone.
 */

const images = [
  "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=1000&q=85",
];

/** Same leaf shape as the hair and skin section */
const LEAF =
  "rounded-tl-[64px] rounded-br-[64px] rounded-tr-2xl rounded-bl-2xl";

const pad = (n: number) => String(n).padStart(2, "0");

export function HairReductionAndInjectablesSection() {
  const { openBooking } = useBooking();
  const [active, setActive] = useState(0);

  const laserTreatments = treatments.filter(
    (t) => t.category === "Hair Reduction & Injectables"
  );

  return (
    <section className="relative overflow-hidden bg-beige py-20 lg:py-28">
      {/* Oversized outlined numeral */}
      <span
        aria-hidden="true"
        style={{ WebkitTextStroke: "1px rgba(53,29,18,0.10)" }}
        className="pointer-events-none absolute -left-6 -top-8 select-none font-serif text-[16rem] font-light italic leading-none text-transparent lg:text-[24rem]"
      >
        03
      </span>

      <div className="relative mx-auto max-w-[1520px] px-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
          className="mb-12 max-w-3xl lg:mb-16"
        >
          <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-taupe-dark">
            <span className="h-px w-10 bg-taupe" />
            Hair reduction and injectables
          </p>
          <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-charcoal sm:text-5xl lg:text-[3.6rem]">
            Laser and injectables,{" "}
            <span className="italic text-taupe-dark">precisely tailored.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-[1.7] text-muted-ink">
            Underarm and body laser hair reduction, Botox, and lipolytic
            injections tailored to your aesthetic goals.
          </p>
        </motion.div>

        {laserTreatments.length === 0 ? (
          <p className="rounded-2xl border border-border-warm bg-cream px-6 py-10 text-center text-muted-ink">
            These treatments are being updated. Please check back soon, or book
            a consultation to ask us directly.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Index list */}
            <ul className="group/list lg:col-span-7">
              {laserTreatments.map((t, i) => (
                <motion.li
                  key={t.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.8, delay: i * 0.08, ease: LUXURY_EASE }}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group/row relative border-b border-border-warm first:border-t"
                >
                  <div className="flex flex-col gap-5 py-7 transition-[transform,opacity] duration-500 group-hover/list:opacity-45 group-hover/row:!opacity-100 lg:flex-row lg:items-center lg:gap-8 lg:py-9 lg:group-hover/row:translate-x-3">
                    <span className="w-12 shrink-0 font-serif text-xl italic text-taupe">
                      {pad(i + 1)}
                    </span>

                    <div className="flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-3">
                        <span className="rounded-full border border-taupe/40 px-3 py-0.5 text-xs tracking-wide text-taupe-dark">
                          {t.modality}
                        </span>
                        <span className="text-xs text-muted-ink">
                          {t.duration}
                        </span>
                      </div>
                      <h3 className="font-serif text-3xl font-normal leading-tight text-charcoal transition-colors duration-500 group-hover/row:text-taupe-dark lg:text-[2.6rem]">
                        {t.title}
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-[1.7] text-muted-ink">
                        {t.summary}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-6 lg:justify-end">
                      <span className="font-serif text-xl text-charcoal">
                        {t.priceLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => openBooking(t.id)}
                        className="group/btn inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-deep-brown px-6 py-3 text-sm font-medium tracking-wide text-cream transition-colors duration-300 hover:bg-taupe-dark"
                      >
                        Book
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                          strokeWidth={1.25}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Underline that draws across on hover */}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-deep-brown transition-transform duration-700 ease-out group-hover/row:scale-x-100"
                  />
                </motion.li>
              ))}
            </ul>

            {/* Sticky photo that follows the hovered row (desktop) */}
            <div className="relative hidden lg:col-span-5 lg:block">
              <div className="sticky top-28">
                <div
                  aria-hidden="true"
                  className={`absolute inset-0 translate-x-4 translate-y-4 border border-taupe/40 ${LEAF}`}
                />
                <div
                  className={`relative aspect-[4/5] overflow-hidden border border-taupe/40 bg-sand/30 ${LEAF}`}
                >
                  {laserTreatments.map((t, i) => (
                    <motion.div
                      key={t.id}
                      initial={false}
                      animate={{
                        opacity: active === i ? 1 : 0,
                        scale: active === i ? 1 : 1.1,
                      }}
                      transition={{ duration: 0.9, ease: LUXURY_EASE }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={images[i % images.length]}
                        alt={t.title}
                        fill
                        sizes="(max-width: 1024px) 0vw, 36vw"
                        className="object-cover"
                      />
                    </motion.div>
                  ))}

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-deep-brown/50 via-transparent to-transparent"
                  />

                  {/* Caption for the active treatment */}
                  <div className="absolute inset-x-6 bottom-5 flex items-center justify-between gap-3 rounded-full border border-cream/40 bg-cream/95 px-5 py-3 backdrop-blur-md shadow-sm">
                    <motion.span
                      key={`title-${active}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: LUXURY_EASE }}
                      className="font-serif text-base sm:text-lg text-charcoal truncate"
                    >
                      {laserTreatments[active]?.title}
                    </motion.span>
                    <motion.span
                      key={`price-${active}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                      className="text-xs sm:text-sm text-taupe-dark shrink-0"
                    >
                      {laserTreatments[active]?.priceLabel}
                    </motion.span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reassurance line */}
        <div className="mt-14 flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="font-serif text-2xl font-light italic text-taupe-dark">
            Every treatment begins with a consultation.
          </p>
          <button
            type="button"
            onClick={() => openBooking()}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-taupe px-7 py-3.5 text-sm font-medium tracking-wide text-charcoal transition-colors duration-300 hover:bg-cream"
          >
            Book consultation
            <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
          </button>
        </div>
      </div>
    </section>
  );
}