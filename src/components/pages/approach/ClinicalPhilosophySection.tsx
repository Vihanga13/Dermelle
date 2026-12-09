"use client";

import React, { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Microscope, Sparkles, ShieldCheck } from "lucide-react";
import { clinicalPillars } from "@/data/clinic";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Clinical philosophy: "The manifesto"
 * ------------------------------------------------------------------
 *  - the statement is set large and lights up word by word as you
 *    scroll, so people actually read it
 *  - the three pillars are full-width cards that stack: each one
 *    slides over the last, which shrinks and settles behind it
 *  - each card changes colour (ivory, champagne, chocolate) so the
 *    stack feels like turning pages
 *  - if a parent clips overflow, sticky simply stops and the cards
 *    fall back to a normal vertical list
 */

const pillarIcons = {
  microscope: Microscope,
  sparkles: Sparkles,
  shield: ShieldCheck,
};

const LEAF =
  "rounded-tl-[110px] rounded-br-[110px] rounded-tr-2xl rounded-bl-2xl";

const themes = [
  {
    card: "bg-cream border-border-warm text-charcoal",
    muted: "text-muted-ink",
    accent: "text-taupe-dark",
    chip: "bg-beige border-border-warm text-taupe-dark",
    stroke: "rgba(53,29,18,0.20)",
  },
  {
    card: "bg-sand border-taupe/40 text-deep-brown",
    muted: "text-deep-brown/70",
    accent: "text-deep-brown",
    chip: "bg-cream/60 border-deep-brown/20 text-deep-brown",
    stroke: "rgba(53,29,18,0.24)",
  },
  {
    card: "bg-deep-brown border-sand/30 text-cream",
    muted: "text-taupe-light",
    accent: "text-sand",
    chip: "bg-cream/10 border-cream/20 text-sand",
    stroke: "rgba(216,200,181,0.28)",
  },
] as const;

const pad = (n: number) => String(n).padStart(2, "0");

/* ---------------------------------------------------------------- */
/* Word-by-word scroll reveal                                        */
/* ---------------------------------------------------------------- */

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}

function RevealText({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.5"],
  });
  const words = text.split(" ");

  return (
    <p
      ref={ref}
      aria-label={text}
      className="flex max-w-6xl flex-wrap gap-x-[0.28em] font-serif text-2xl font-light leading-[1.35] text-charcoal sm:text-3xl lg:text-[2.6rem]"
    >
      {words.map((w, i) => (
        <Word
          key={`${w}-${i}`}
          progress={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
        >
          {w}
        </Word>
      ))}
    </p>
  );
}

/* ---------------------------------------------------------------- */
/* Stacking pillar card                                              */
/* ---------------------------------------------------------------- */

type Pillar = (typeof clinicalPillars)[number];

function PillarCard({
  pillar,
  index,
  total,
  progress,
}: {
  pillar: Pillar;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const Icon = pillarIcons[pillar.icon];
  const theme = themes[index % themes.length];

  // Earlier cards settle slightly smaller as later ones cover them
  const targetScale = 1 - (total - 1 - index) * 0.05;
  const scale = useTransform(progress, [index / total, 1], [1, targetScale]);

  return (
    <div
      className="sticky mb-10 last:mb-0"
      style={{ top: `calc(5.5rem + ${index * 1.5}rem)` }}
    >
      <motion.article
        style={{ scale, transformOrigin: "top center" }}
        className={`relative min-h-[400px] overflow-hidden rounded-[2rem] border p-8 shadow-xl sm:p-12 lg:min-h-[440px] lg:p-14 ${theme.card}`}
      >
        {/* Decorative leaf */}
        <div
          aria-hidden="true"
          style={{ borderColor: theme.stroke }}
          className={`pointer-events-none absolute -bottom-12 -right-6 h-60 w-48 rotate-12 border ${LEAF}`}
        />
        <div
          aria-hidden="true"
          style={{ borderColor: theme.stroke }}
          className={`pointer-events-none absolute -bottom-6 right-6 h-60 w-48 rotate-12 border ${LEAF}`}
        />

        <div className="relative grid h-full gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Outlined numeral */}
          <div className="lg:col-span-4">
            <span
              aria-hidden="true"
              style={{ WebkitTextStroke: `1px ${theme.stroke}` }}
              className="block select-none font-serif text-[7rem] font-light italic leading-none text-transparent lg:text-[11rem]"
            >
              {pad(index + 1)}
            </span>
          </div>

          <div className="flex flex-col justify-center lg:col-span-8">
            <div className="mb-6 flex items-center gap-4">
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full border ${theme.chip}`}
              >
                <Icon className="h-5 w-5" strokeWidth={1.25} />
              </span>
              <span className={`text-sm tracking-wide ${theme.accent}`}>
                The DERMELLE standard
              </span>
            </div>

            <h3 className="font-serif text-3xl font-light leading-[1.08] tracking-[-0.01em] sm:text-4xl lg:text-5xl">
              {pillar.title}
            </h3>
            <p
              className={`mt-5 max-w-xl text-sm leading-[1.8] sm:text-base ${theme.muted}`}
            >
              {pillar.description}
            </p>
          </div>
        </div>
      </motion.article>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Section                                                           */
/* ---------------------------------------------------------------- */

export function ClinicalPhilosophySection() {
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: LUXURY_EASE }}
      >
        <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-taupe-dark">
          <span className="h-px w-10 bg-taupe" />
          Clinical philosophy
        </p>
        <h2 className="max-w-3xl font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-charcoal sm:text-5xl lg:text-[3.8rem]">
          Rooted in science,{" "}
          <span className="italic text-taupe-dark">delivered with restraint.</span>
        </h2>
      </motion.div>

      <div className="mt-12 lg:mt-16">
        <RevealText text="We reject over-correction in favor of measurable cellular longevity, preserving natural expression and follicular vitality." />
      </div>

      {clinicalPillars.length > 0 && (
        <div
          ref={stackRef}
          className="mt-16 border-b border-border-warm pb-24 lg:mt-24"
        >
          {clinicalPillars.map((pillar, index) => (
            <PillarCard
              key={pillar.id}
              pillar={pillar}
              index={index}
              total={clinicalPillars.length}
              progress={scrollYProgress}
            />
          ))}
        </div>
      )}
    </>
  );
}