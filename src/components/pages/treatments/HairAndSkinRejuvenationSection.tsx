"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { treatments } from "@/data/treatments";
import { useBooking } from "@/context/BookingContext";

/**
 * Hair and skin rejuvenation: "The gallery walk"
 * ------------------------------------------------------------------
 * Same scroll-linked horizontal track as before, but:
 *  - cards use a butterfly-wing "leaf" shape (switch via SHAPE_NAME)
 *  - photos drift inside their frames as you scroll (parallax)
 *  - cards sit at staggered heights for an editorial rhythm
 *  - details unfold on hover; the booking button is always visible
 *  - a live 01 / 04 counter and progress line track your place
 *  - the track length is measured, so it works for any number of cards
 */

const hairImages = [
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=1000&q=85",
  "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=1000&q=85",
];

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Card shape. Change SHAPE_NAME to switch the look of every card:
 *  - "leaf"  : two opposite corners swept round, like a butterfly wing
 *  - "pill"  : tall capsule
 *  - "soft"  : plain rounded rectangle
 *  - "arch"  : the previous arch top
 */
const SHAPES = {
  leaf: {
    frame: "rounded-tl-[64px] rounded-br-[64px] rounded-tr-2xl rounded-bl-2xl",
    numeral: "left-5 top-5 text-4xl",
  },
  pill: {
    frame: "rounded-[999px]",
    numeral: "left-1/2 top-[9%] -translate-x-1/2 text-5xl",
  },
  soft: {
    frame: "rounded-3xl",
    numeral: "left-7 top-7 text-5xl",
  },
  arch: {
    frame: "rounded-t-[999px] rounded-b-3xl",
    numeral: "left-1/2 top-[11%] -translate-x-1/2 text-5xl",
  },
} as const;

const SHAPE_NAME: keyof typeof SHAPES = "leaf";
const SHAPE = SHAPES[SHAPE_NAME];

export function HairAndSkinRejuvenationSection() {
  const { openBooking } = useBooking();
  const hairTreatments = treatments.filter(
    (t) => t.category === "Hair & Skin Rejuvenation"
  );
  const total = hairTreatments.length;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  /* Measure how far the track really needs to travel */
  const maxX = useMotionValue(0);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () =>
      maxX.set(Math.max(0, el.scrollWidth - window.innerWidth));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [maxX, total]);

  const trackX = useTransform([scrollYProgress, maxX], (v) => {
    const [p, m] = v as number[];
    return -p * m;
  });

  /* Parallax for photos inside frames and for the big numeral */
  const imgX = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);
  const numeralY = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (total === 0) return;
    const next = Math.min(total - 1, Math.floor(v * (total + 0.4)));
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <div
      ref={wrapperRef}
      style={{ height: `${170 + total * 38}vh` }}
      className="relative bg-deep-brown"
    >
      <section className="sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden bg-deep-brown py-8 text-cream lg:h-screen lg:py-10">
        {/* Oversized outlined numeral */}
        <motion.span
          aria-hidden="true"
          style={{
            y: numeralY,
            WebkitTextStroke: "1px rgba(216,200,181,0.16)",
          }}
          className="pointer-events-none absolute -right-8 -top-10 select-none font-serif text-[18rem] font-light italic leading-none text-transparent lg:text-[26rem]"
        >
          02
        </motion.span>

        {/* Champagne glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_40%_at_20%_30%,rgba(216,200,181,0.10),transparent_70%)]"
        />

        {/* Header */}
        <div className="relative mx-auto w-full max-w-[1520px] px-6 lg:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-6 lg:mb-10">
            <div className="max-w-2xl">
              <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-sand">
                <span className="h-px w-10 bg-taupe" />
                Hair and skin rejuvenation
              </p>
              <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-beige sm:text-5xl lg:text-[3.6rem]">
                Hair and skin,{" "}
                <span className="italic text-sand">renewed from within.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-[1.7] text-taupe-light sm:text-base">
                PRP, GFC, microneedling with PDRN, and MDA body polishing,
                supporting postpartum hair loss recovery, dull skin, and total
                rejuvenation.
              </p>
            </div>

            {/* Live counter */}
            <div
              className="hidden items-baseline gap-2 font-serif tabular-nums sm:flex"
              aria-live="polite"
            >
              <span className="relative inline-block h-[1.25em] w-[1.8ch] overflow-hidden text-6xl font-light leading-[1.25] text-cream">
                <motion.span
                  key={active}
                  initial={{ y: "70%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  {pad(active + 1)}
                </motion.span>
              </span>
              <span className="text-2xl font-light text-cream/30">
                / {pad(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Scroll-linked track */}
        <motion.div
          ref={trackRef}
          style={{ x: trackX, willChange: "transform" }}
          className="relative flex w-max items-center gap-6 px-6 lg:gap-10 lg:px-10"
        >
          {hairTreatments.map((t, idx) => (
            <article
              key={t.id}
              className={
                "group relative h-[clamp(400px,56vh,560px)] w-[78vw] shrink-0 sm:w-[340px] lg:w-[380px] " +
                (idx % 2 ? "lg:translate-y-8" : "lg:-translate-y-2")
              }
            >
              <div className={`relative h-full w-full overflow-hidden ${SHAPE.frame} border border-taupe/30 bg-espresso transition-colors duration-500 group-hover:border-sand/60 group-focus-within:border-sand/60`}>
                {/* Photo that drifts inside its frame */}
                <motion.div
                  style={{ x: imgX, scale: 1.12, willChange: "transform" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={hairImages[idx % hairImages.length]}
                    alt={t.title}
                    fill
                    sizes="(max-width: 640px) 78vw, 400px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </motion.div>

                {/* Readability gradients */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-deep-brown via-deep-brown/80 to-deep-brown/40"
                />

                {/* Index numeral at the crown of the arch */}
                <span
                  aria-hidden="true"
                  className={`absolute ${SHAPE.numeral} rounded-full bg-deep-brown/85 px-3.5 py-0.5 font-serif font-light italic text-cream`}
                >
                  {pad(idx + 1)}
                </span>

                {/* Content */}
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                  <div className="mb-3 flex items-center justify-between gap-4">
                    <span className="rounded-full border border-cream/20 bg-deep-brown/85 px-3.5 py-1 text-xs tracking-wide text-sand">
                      {t.duration}
                    </span>
                    <span className="font-serif text-lg text-beige">
                      {t.priceLabel}
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-normal leading-tight text-beige sm:text-[1.75rem]">
                    {t.title}
                  </h3>

                  {/* Details unfold on hover (always open on touch screens) */}
                  <div className="grid grid-rows-[1fr] transition-[grid-template-rows] duration-500 ease-out lg:grid-rows-[0fr] lg:group-hover:grid-rows-[1fr] lg:group-focus-within:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <p className="mt-3 text-sm leading-[1.65] text-taupe-light">
                        {t.summary}
                      </p>
                      <dl className="mt-3 hidden space-y-1 border-t border-cream/10 pt-3 text-xs text-taupe-light sm:block">
                        <div className="flex gap-2">
                          <dt className="text-sand">Modality</dt>
                          <dd>{t.modality}</dd>
                        </div>
                        <div className="flex gap-2">
                          <dt className="text-sand">Results</dt>
                          <dd>{t.targetResults}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openBooking(t.id)}
                    className="group/btn mt-4 inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-cream px-6 py-3 text-sm font-medium tracking-wide text-deep-brown transition-colors duration-300 hover:bg-sand"
                  >
                    Book hair protocol
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                      strokeWidth={1.25}
                    />
                  </button>
                </div>
              </div>
            </article>
          ))}

          {/* Closing arch */}
          <div className={`flex h-[clamp(400px,56vh,560px)] w-[78vw] shrink-0 flex-col items-center justify-center ${SHAPE.frame} border border-sand/30 px-8 py-12 text-center sm:w-[340px] lg:w-[380px]`}>
            <p className="font-serif text-3xl font-light italic leading-tight text-sand">
              Not sure which protocol suits you?
            </p>
            <p className="mt-4 text-sm leading-[1.7] text-taupe-light">
              Start with a private consultation and we will plan it around your
              skin and hair.
            </p>
            <button
              type="button"
              onClick={() => openBooking()}
              className="mt-6 inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-cream/30 px-6 py-3 text-sm font-medium tracking-wide text-cream transition-colors duration-300 hover:border-sand hover:bg-cream/10"
            >
              Book consultation
              <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
            </button>
          </div>
        </motion.div>

        {/* Progress line */}
        <div className="relative mx-auto mt-10 w-full max-w-[1520px] px-6 lg:mt-14 lg:px-10">
          <div className="flex items-center gap-4">
            <span className="text-xs tracking-wide text-sand/70">
              Keep scrolling
            </span>
            <div className="relative h-px flex-1 bg-cream/15">
              <motion.div
                style={{ scaleX: scrollYProgress }}
                className="absolute inset-0 origin-left bg-sand"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}