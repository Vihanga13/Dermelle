"use client";

import React, { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Microscope,
  Sparkles,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Sanctuary experience: "A visit, step by step"
 * ------------------------------------------------------------------
 *  - the three features become the three stages of a visit, laid out
 *    along a vertical line that draws itself as you scroll
 *  - each stage has a leaf-shaped node that fills with champagne when
 *    the line reaches it
 *  - text and photo swap sides on each row (stacked on mobile)
 *  - photos use the leaf shape, mirrored on alternate rows
 */

type Feature = {
  tag: string;
  icon: LucideIcon;
  title: string;
  description: string;
  image: string;
  alt: string;
};

const sanctuaryFeatures: Feature[] = [
  {
    tag: "Diagnostic Precision",
    icon: Microscope,
    title: "3D Skin & Follicular Assessment",
    description:
      "Every consultation begins with thorough dermatological and scalp evaluation so your protocol is calibrated to your exact barrier and hair health.",
    image:
      "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1100&q=85",
    alt: "Skin assessment during a consultation at DERMELLE",
  },
  {
    tag: "Restorative Suites",
    icon: Sparkles,
    title: "Private Treatment Suites",
    description:
      "Quiet, light-diffused treatment rooms designed for HydraFacial, Carbon Laser, PRP, GFC, and injectable sessions in complete privacy.",
    image:
      "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1100&q=85",
    alt: "Private treatment suite at DERMELLE",
  },
  {
    tag: "Concierge Care",
    icon: ShieldCheck,
    title: "Discreet Scheduling & Aftercare",
    description:
      "Unhurried appointments with dedicated post-procedure guidance so your skin and hair recover comfortably and predictably.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1100&q=85",
    alt: "Aftercare products and guidance at DERMELLE",
  },
];

const LEAF =
  "rounded-tl-[120px] rounded-br-[120px] rounded-tr-2xl rounded-bl-2xl";
const LEAF_MIRROR =
  "rounded-tr-[120px] rounded-bl-[120px] rounded-tl-2xl rounded-br-2xl";

const pad = (n: number) => String(n).padStart(2, "0");

/** Leaf-shaped node that fills with champagne as the line reaches it */
function Node({
  Icon,
  progress,
  index,
  total,
}: {
  Icon: LucideIcon;
  progress: MotionValue<number>;
  index: number;
  total: number;
}) {
  const start = (index / total) * 0.85;
  const fill = useTransform(progress, [start, start + 0.08], [0, 1]);
  const shape =
    "rounded-bl-lg rounded-br-[1.4rem] rounded-tl-[1.4rem] rounded-tr-lg lg:rounded-br-[1.9rem] lg:rounded-tl-[1.9rem]";

  return (
    <span
      className={`relative z-10 flex h-10 w-10 items-center justify-center border border-sand/40 bg-deep-brown text-sand lg:h-16 lg:w-16 ${shape}`}
    >
      <Icon className="h-4 w-4 lg:h-6 lg:w-6" strokeWidth={1.25} />
      <motion.span
        aria-hidden="true"
        style={{ opacity: fill }}
        className={`absolute inset-0 flex items-center justify-center bg-sand text-deep-brown ${shape}`}
      >
        <Icon className="h-4 w-4 lg:h-6 lg:w-6" strokeWidth={1.25} />
      </motion.span>
    </span>
  );
}

export function SanctuaryFeaturesSection() {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 0.7", "end 0.6"],
  });
  const total = sanctuaryFeatures.length;

  return (
    <section className="relative overflow-hidden bg-deep-brown py-20 text-cream lg:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_85%_10%,rgba(216,200,181,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1520px] px-6 lg:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
          className="mb-16 max-w-3xl lg:mb-24"
        >
          <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-sand">
            <span className="h-px w-10 bg-taupe" />
            The sanctuary experience
          </p>
          <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-beige sm:text-5xl lg:text-[3.6rem]">
            Designed for calm,{" "}
            <span className="italic text-sand">
              calibrated for clinical results.
            </span>
          </h2>
        </motion.div>

        <div ref={listRef} className="relative">
          {/* Line: faint track plus a fill that draws with scroll */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-5 top-0 w-px -translate-x-1/2 bg-cream/15 lg:left-1/2"
          >
            <motion.div
              style={{ scaleY: scrollYProgress }}
              className="h-full w-full origin-top bg-sand"
            />
          </div>

          <div className="space-y-20 lg:space-y-28">
            {sanctuaryFeatures.map((item, i) => {
              const flip = i % 2 === 1;
              return (
                <div
                  key={item.title}
                  className="relative grid gap-8 pl-16 lg:grid-cols-[1fr_4rem_1fr] lg:items-center lg:gap-0 lg:pl-0"
                >
                  {/* Node */}
                  <div className="absolute left-0 top-0 lg:static lg:col-start-2 lg:row-start-1 lg:flex lg:justify-center">
                    <Node
                      Icon={item.icon}
                      progress={scrollYProgress}
                      index={i}
                      total={total}
                    />
                  </div>

                  {/* Text */}
                  <motion.div
                    initial={{ opacity: 0, x: flip ? 40 : -40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.9, ease: LUXURY_EASE }}
                    className={
                      flip
                        ? "lg:col-start-3 lg:row-start-1 lg:pl-16"
                        : "lg:col-start-1 lg:row-start-1 lg:pr-16"
                    }
                  >
                    <div className={`max-w-md ${flip ? "" : "lg:ml-auto"}`}>
                      <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-sand">
                        <span className="font-serif text-2xl italic text-taupe-light">
                          {pad(i + 1)}
                        </span>
                        <span className="h-px w-8 bg-taupe" />
                        {item.tag}
                      </p>
                      <h3 className="font-serif text-3xl font-light leading-[1.1] text-beige sm:text-4xl">
                        {item.title}
                      </h3>
                      <p className="mt-4 text-sm leading-[1.8] text-taupe-light sm:text-base">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>

                  {/* Photo */}
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 1, delay: 0.1, ease: LUXURY_EASE }}
                    className={
                      flip
                        ? "lg:col-start-1 lg:row-start-1 lg:pr-16"
                        : "lg:col-start-3 lg:row-start-1 lg:pl-16"
                    }
                  >
                    <div
                      className={`group relative aspect-[4/3] w-full overflow-hidden border border-sand/30 bg-espresso ${
                        flip ? LEAF_MIRROR : LEAF
                      }`}
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-deep-brown/50 via-transparent to-transparent"
                      />
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}