"use client";

import React, { useEffect, useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * DERMELLE hero: "The wings open"
 * ------------------------------------------------------------------
 * The brand mark is a butterfly, so the hero is one. Two arched
 * photographs act as wings hinged on either side of the headline.
 *  - On load they unfold from closed to open.
 *  - On scroll they slowly fold back in.
 *  - Moving the cursor up and down makes them flap slightly.
 * Everything else stays quiet so the wings are the memorable thing.
 */

const treatments = [
  "HydraFacial",
  "Carbon Laser Peel",
  "Microneedling",
  "MDA Body Polishing",
  "PRP / PRF / GFC Therapy",
  "Botox",
  "Lipolytic Injections",
  "Brightening Peel",
  "PDRN",
  "Laser Hair Reduction",
];

/* ---------------------------------------------------------------- */
/* Wing                                                              */
/* ---------------------------------------------------------------- */

type WingProps = {
  side: "left" | "right";
  src: string;
  alt: string;
  caption: string;
  load: MotionValue<number>; // 78 -> 0 on page load
  fold: MotionValue<number>; // 0 -> 40 as the page scrolls
  flap: MotionValue<number>; // -1 -> 1 from cursor height
  priority?: boolean;
};

function Wing({ side, src, alt, caption, load, fold, flap, priority }: WingProps) {
  const isLeft = side === "left";
  // Left wing is hinged on its right edge, so "closed" is a negative angle.
  const sign = isLeft ? -1 : 1;

  const rotateY = useTransform([load, fold, flap], (v) => {
    const [l, f, p] = v as number[];
    return sign * (l + f + p * 6);
  });
  const opacity = useTransform(load, [78, 52], [0, 1]);
  const filter = useTransform(
    rotateY,
    (a) => `brightness(${1 - Math.min(Math.abs(a), 90) / 170})`
  );

  return (
    <div
      className={
        "relative w-[46%] lg:absolute lg:top-1/2 lg:w-[24%] lg:-translate-y-1/2 " +
        (isLeft ? "lg:left-[1%]" : "lg:right-[1%]")
      }
    >
      {/* Ghost outline offset behind the wing for depth */}
      <div
        aria-hidden="true"
        className={
          "absolute inset-0 hidden rounded-t-[999px] rounded-b-3xl border border-sand/30 lg:block " +
          (isLeft ? "translate-x-4 translate-y-4" : "-translate-x-4 translate-y-4")
        }
      />

      <motion.div
        style={{
          rotateY,
          rotateZ: sign * 5,
          opacity,
          filter,
          transformPerspective: 1400,
          transformOrigin: isLeft ? "100% 60%" : "0% 60%",
        }}
        className="relative aspect-[3/4.4] w-full overflow-hidden rounded-t-[999px] rounded-b-3xl border border-sand/40 bg-black/20 shadow-2xl"
      >
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 46vw, 24vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-deep-brown/70 via-transparent to-transparent"
        />
        <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cream/25 bg-deep-brown/75 px-4 py-1.5 text-xs tracking-wide text-cream backdrop-blur-md">
          {caption}
        </span>
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Small pieces                                                      */
/* ---------------------------------------------------------------- */

/** One headline line that rises out of a mask. */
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

/** Slowly rotating circular text that opens the booking modal. */
function BookingBadge({ onClick }: { onClick: () => void }) {
  const pathId = useId();
  const reduce = useReducedMotion();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Book a private consultation"
      className="group relative flex h-32 w-32 cursor-pointer items-center justify-center rounded-full bg-cream text-deep-brown shadow-2xl transition-transform duration-500 hover:scale-105"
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
            Private consultations ✦ Thalawathugoda ✦
          </textPath>
        </text>
      </motion.svg>
      <ArrowRight
        className="relative h-6 w-6 -rotate-45 transition-transform duration-500 group-hover:rotate-0"
        strokeWidth={1.25}
      />
    </button>
  );
}

/* ---------------------------------------------------------------- */
/* Hero                                                              */
/* ---------------------------------------------------------------- */

export function HeroSection() {
  const { openBooking } = useBooking();
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  // 1. Unfold on load
  const load = useMotionValue(reduce ? 0 : 78);
  useEffect(() => {
    if (reduce) {
      load.set(0);
      return;
    }
    const controls = animate(load, 0, {
      duration: 1.9,
      delay: 0.2,
      ease: LUXURY_EASE,
    });
    return () => controls.stop();
  }, [reduce, load]);

  // 2. Fold back as the page scrolls away
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const fold = useTransform(scrollYProgress, [0, 0.7], [0, reduce ? 0 : 40]);

  // 3. Gentle flap from cursor height
  const flapRaw = useMotionValue(0);
  const flap = useSpring(flapRaw, { stiffness: 60, damping: 18 });
  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    flapRaw.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMove}
      className="relative overflow-hidden bg-deep-brown text-cream"
    >
      {/* Champagne glow behind the headline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_45%,rgba(216,200,181,0.18),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1600px] px-6 pt-12 pb-20 lg:px-10 lg:pt-16 lg:pb-32">
        {/* Wings: a row on mobile, hinged either side of the text on desktop */}
        <div className="relative mx-auto flex w-full max-w-sm justify-center gap-1 lg:absolute lg:inset-0 lg:max-w-none lg:block">
          <Wing
            side="left"
            src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=85"
            alt="Calm facial treatment at DERMELLE"
            caption="Skin rejuvenation"
            load={load}
            fold={fold}
            flap={flap}
            priority
          />
          <Wing
            side="right"
            src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=85"
            alt="DERMELLE skincare serums"
            caption="Hair restoration"
            load={load}
            fold={fold}
            flap={flap}
          />
        </div>

        {/* Centre column */}
        <div className="relative z-10 mx-auto mt-12 flex max-w-2xl flex-col items-center text-center lg:mt-0 lg:min-h-[36rem] lg:justify-center">
          {/* Butterfly body: a hairline that draws in above the text */}
          <motion.span
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.2, delay: 0.5, ease: LUXURY_EASE }}
            style={{ transformOrigin: "top" }}
            className="mb-8 hidden h-16 w-px bg-gradient-to-b from-transparent to-sand/70 lg:block"
          />

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.6, ease: LUXURY_EASE }}
            className="mb-6 text-sm tracking-wide text-sand"
          >
            Advanced aesthetic skin and hair clinic
          </motion.p>

          <h1 className="font-serif text-[clamp(2.5rem,4.6vw,5rem)] font-light leading-[1.02] tracking-[-0.025em] text-cream">
            <MaskLine delay={0.55}>Clinical precision,</MaskLine>
            <MaskLine delay={0.7}>elevated to</MaskLine>
            <MaskLine delay={0.85}>
              {/* Champagne shimmer sweeps across the italic line */}
              <motion.span
                className="inline-block bg-clip-text pr-[0.1em] italic text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(100deg,#D8C8B5 0%,#D8C8B5 38%,#F8F6F1 50%,#D8C8B5 62%,#D8C8B5 100%)",
                  backgroundSize: "250% 100%",
                  backgroundPosition: "120% 0",
                }}
                animate={
                  reduce ? undefined : { backgroundPosition: ["120% 0", "-20% 0"] }
                }
                transition={{
                  duration: 5,
                  ease: "linear",
                  repeat: Infinity,
                  repeatDelay: 3,
                  delay: 2.2,
                }}
              >
                quiet luxury.
              </motion.span>
            </MaskLine>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.15, ease: LUXURY_EASE }}
            className="mt-7 max-w-md text-base leading-[1.75] text-cream/70"
          >
            Evidence-based skin rejuvenation and regenerative hair therapies,
            planned around your skin and delivered in a calm, private clinic.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.3, ease: LUXURY_EASE }}
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <button
              type="button"
              onClick={() => openBooking()}
              className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full bg-cream px-8 py-4 text-sm font-medium tracking-wide text-deep-brown"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 -translate-x-full bg-sand transition-transform duration-500 ease-out group-hover:translate-x-0"
              />
              <span className="relative">Book consultation</span>
              <ArrowRight
                className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.25}
              />
            </button>

            <Link
              href="/services"
              className="inline-flex items-center justify-center rounded-full border border-cream/30 px-8 py-4 text-sm font-medium tracking-wide text-cream transition-colors duration-300 hover:border-sand hover:bg-cream/10"
            >
              Explore treatments
            </Link>
          </motion.div>

          <motion.span
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ duration: 1.2, delay: 1.5, ease: LUXURY_EASE }}
            style={{ transformOrigin: "top" }}
            className="mt-10 hidden h-14 w-px bg-gradient-to-b from-sand/70 to-transparent lg:block"
          />
        </div>
      </div>

      {/* Treatment marquee */}
      <div className="relative border-y border-cream/10 bg-black/25 py-6">
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <motion.ul
            className="flex w-max items-center gap-10 whitespace-nowrap"
            animate={reduce ? undefined : { x: ["0%", "-50%"] }}
            transition={{ duration: 45, ease: "linear", repeat: Infinity }}
          >
            {[...treatments, ...treatments].map((t, i) => (
              <li
                key={`${t}-${i}`}
                className="flex items-center gap-10 font-serif text-2xl italic text-sand sm:text-3xl"
              >
                {t}
                <Sparkles
                  className="h-4 w-4 text-sand/50"
                  strokeWidth={1.25}
                  aria-hidden="true"
                />
              </li>
            ))}
          </motion.ul>
        </div>
      </div>

      {/* Rotating booking badge straddling the marquee edge (desktop) */}
      <div className="absolute bottom-[5.25rem] left-1/2 z-20 hidden -translate-x-1/2 lg:block">
        <BookingBadge onClick={() => openBooking()} />
      </div>
    </section>
  );
}