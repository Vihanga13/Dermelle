"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * DERMELLE hero: "The treatment ring"
 * ------------------------------------------------------------------
 * A completely different idea from the wings and the spotlight.
 * The hero is a standing ring of treatment photographs, like a
 * rotating display in a gallery:
 *  - eight leaf-shaped cards sit on a 3D cylinder under the headline
 *  - it turns slowly on its own, spins up when you scroll, and you
 *    can grab it and drag it left or right (mouse or finger)
 *  - each card is double-sided, so the far side of the ring reads
 *    correctly too (no mirrored images)
 *  - on load the ring spins in from the side and settles
 *  - the buttons live outside the 3D scene, so a card can never
 *    block a click
 *  - reduced motion: no spinning, ring stays still but is draggable
 */

const CARDS = [
  {
    label: "HydraFacial",
    src: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "Carbon Laser Peel",
    src: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "Microneedling",
    src: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "PRP / PRF / GFC",
    src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "Botox",
    src: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "Brightening Peel",
    src: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "PDRN",
    src: "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=600&q=85",
  },
  {
    label: "Laser Hair Reduction",
    src: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=85",
  },
];

const LEAF =
  "rounded-tl-[70px] rounded-br-[70px] rounded-tr-2xl rounded-bl-2xl";
const LEAF_MIRROR =
  "rounded-tr-[70px] rounded-bl-[70px] rounded-tl-2xl rounded-br-2xl";

/** One face of a card. Hidden when it points away, so two faces make a double-sided card. */
function Face({
  src,
  label,
  index,
  back,
}: {
  src: string;
  label: string;
  index: number;
  back?: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 overflow-hidden border border-sand/60 bg-beige shadow-lg ${
        index % 2 === 0 ? LEAF : LEAF_MIRROR
      }`}
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform: back ? "rotateY(180deg)" : undefined,
      }}
    >
      <Image
        src={src}
        alt={back ? "" : label}
        fill
        sizes="(max-width: 640px) 130px, 240px"
        draggable={false}
        className="select-none object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-deep-brown/55 via-transparent to-transparent"
      />
      <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-cream/30 bg-deep-brown/90 px-3 py-1 text-[11px] tracking-wide text-cream sm:text-xs">
        {label}
      </span>
    </div>
  );
}

function MaskLine({
  children,
  delay,
}: {
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <span className="block overflow-hidden pb-[0.14em]">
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

const SNOWFLAKES = Array.from({ length: 34 }, (_, i) => ({
  id: i,
  left: ((i * 29 + 7) % 98) + 1,
  size: 4 + (i % 5),
  duration: 8 + (i % 7) * 1.4,
  delay: -((i * 1.3) % 12),
  drift: (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 6),
  opacity: 0.5 + (i % 4) * 0.12,
}));

function Snowfall() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <motion.span
          key={flake.id}
          className="absolute -top-4 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.95)]"
          style={{
            left: `${flake.left}%`,
            width: flake.size,
            height: flake.size,
          }}
          initial={{ y: "-5vh", x: 0, opacity: 0 }}
          animate={{
            y: "110vh",
            x: [0, flake.drift, -flake.drift * 0.6, flake.drift * 0.4, 0],
            opacity: [0, flake.opacity, flake.opacity, 0],
          }}
          transition={{
            duration: flake.duration,
            delay: flake.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

export function HeroSection() {
  const { openBooking } = useBooking();
  const reduce = useReducedMotion();

  // Four sources of rotation, added together
  const auto = useMotionValue(0); // slow constant turn
  const manual = useMotionValue(0); // from dragging
  const intro = useMotionValue(reduce ? 0 : 200); // spin-in on load
  const { scrollY } = useScroll();
  const scrollSpin = useTransform(scrollY, (y) => (reduce ? 0 : y * 0.12));

  const rotateY = useTransform(
    [auto, manual, intro, scrollSpin],
    (v) => (v as number[]).reduce((a, b) => a + b, 0)
  );

  useEffect(() => {
    if (reduce) return;
    const controls = animate(intro, 0, {
      duration: 2.4,
      delay: 0.3,
      ease: LUXURY_EASE,
    });
    return () => controls.stop();
  }, [reduce, intro]);

  const dragging = useRef(false);
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const velocity = useRef(0);
  const inertiaAnim = useRef<ReturnType<typeof animate> | null>(null);

  useAnimationFrame((_, delta) => {
    if (reduce || dragging.current) return;
    auto.set(auto.get() + delta * 0.005); // about 5 degrees a second
  });

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    inertiaAnim.current?.stop();
    dragging.current = true;
    lastX.current = e.clientX;
    lastTime.current = performance.now();
    velocity.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    const now = performance.now();
    const dx = e.clientX - lastX.current;
    const dt = Math.max(1, now - lastTime.current);
    lastX.current = e.clientX;
    lastTime.current = now;
    const deltaDeg = dx * 0.55;
    velocity.current = (deltaDeg / dt) * 16; // degrees per ~16ms frame
    manual.set(manual.get() + deltaDeg);
  };
  const endDrag = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const v = velocity.current;
    if (!reduce && Math.abs(v) > 0.25) {
      inertiaAnim.current = animate(manual, manual.get() + v * 12, {
        duration: 0.75,
        ease: [0.22, 1, 0.36, 1],
      });
    }
  };

  const n = CARDS.length;

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream via-beige to-sand/50 pb-16 pt-8 [--w:128px] sm:[--w:170px] lg:[--w:210px] lg:pb-20 lg:pt-10 xl:[--w:230px]">
      {/* Soft sun behind the ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[58%] h-[calc(var(--w)*4)] w-[calc(var(--w)*4)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sand/50 blur-3xl"
      />

      {/* Gentle falling snow effect */}
      <Snowfall />

      <div className="relative mx-auto max-w-[1520px] px-6 text-center lg:px-10">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: LUXURY_EASE }}
          className="mb-5 flex items-center justify-center gap-3 text-sm tracking-wide text-taupe-dark"
        >
          <span className="h-px w-10 bg-taupe" />
          Advanced aesthetic skin and hair clinic
          <span className="h-px w-10 bg-taupe" />
        </motion.p>

        <h1 className="font-serif text-[clamp(2.8rem,8.4vw,8rem)] font-light leading-[0.98] tracking-[-0.035em] text-charcoal">
          <MaskLine delay={0.3}>Quiet luxury,</MaskLine>
          <MaskLine delay={0.45}>
            <span className="italic text-taupe-dark">clinical precision.</span>
          </MaskLine>
        </h1>
      </div>

      {/* 3D scene */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative mx-auto mt-4 h-[calc(var(--w)*2)] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{
          perspective: 1700,
          perspectiveOrigin: "50% 35%",
          transformStyle: "preserve-3d",
        }}
        aria-label="Treatments carousel. Drag to turn it."
        role="group"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.4 }}
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              transformStyle: "preserve-3d",
              willChange: "transform",
              rotateX: -7,
              rotateY,
            }}
          >
            {CARDS.map((card, i) => (
              <div
                key={`${card.label}-${i}`}
                className="absolute left-1/2 top-1/2"
                style={{
                  width: "var(--w)",
                  height: "calc(var(--w) * 1.35)",
                  marginLeft: "calc(var(--w) / -2)",
                  marginTop: "calc(var(--w) * -0.675)",
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${(360 / n) * i}deg) translateZ(calc(var(--w) * 1.3))`,
                }}
              >
                <Face src={card.src} label={card.label} index={i} />
                <Face src={card.src} label={card.label} index={i} back />
              </div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      {/* Copy and buttons: outside the 3D scene so nothing can block a click */}
      <div className="relative mx-auto mt-6 flex max-w-[1520px] flex-col items-center px-6 text-center lg:mt-8 lg:px-10">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1, ease: LUXURY_EASE }}
          className="max-w-lg text-base leading-[1.75] text-muted-ink"
        >
          Evidence-based skin rejuvenation and regenerative hair therapies,
          planned around your skin and delivered in a calm, private clinic.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.15, ease: LUXURY_EASE }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={() => openBooking()}
            className="group relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full bg-deep-brown px-8 py-4 text-sm font-medium tracking-wide text-cream"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-taupe-dark transition-transform duration-500 ease-out group-hover:translate-x-0"
            />
            <span className="relative">Book consultation</span>
            <ArrowRight
              className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              strokeWidth={1.25}
            />
          </button>

          <Link
            href="/treatments"
            className="inline-flex items-center justify-center rounded-full border border-taupe px-8 py-4 text-sm font-medium tracking-wide text-charcoal transition-colors duration-300 hover:bg-cream"
          >
            Explore treatments
          </Link>
        </motion.div>

        <p className="mt-8 text-xs tracking-wide text-taupe-dark">
          Drag the ring to look around
        </p>
      </div>
    </section>
  );
}