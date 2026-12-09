"use client";

import React, { useState } from "react";
import Image from "next/image";
import { specialists } from "@/data/specialists";
import { FadeUp } from "@/components/ui/MotionPrimitives";

/**
 * Specialists: "The stage"
 * ------------------------------------------------------------------
 * A dark chocolate block that interrupts the ivory page on purpose.
 *  - desktop: tall portrait panels sit side by side. Hover, focus or
 *    tap one and it widens like a curtain opening, revealing the
 *    portrait in full colour with the name, role and bio.
 *    The others narrow to slim strips with the name set vertically.
 *  - mobile: a calm stack of cards (no hover needed)
 *  - leaf shape from the treatment sections, kept for consistency
 */

const LEAF =
  "rounded-tl-[140px] rounded-br-[140px] rounded-tr-2xl rounded-bl-2xl";
const LEAF_MIRROR =
  "rounded-tr-[140px] rounded-bl-[140px] rounded-tl-2xl rounded-br-2xl";

const pad = (n: number) => String(n).padStart(2, "0");

export function SpecialistsSection() {
  const [active, setActive] = useState(0);

  return (
    <div id="specialists" className="pt-16 lg:pt-20">
      <div className="relative overflow-hidden rounded-[2rem] bg-deep-brown px-6 py-14 text-cream lg:px-12 lg:py-20">
        {/* Giant outlined word behind the header */}
        <span
          aria-hidden="true"
          style={{ WebkitTextStroke: "1px rgba(216,200,181,0.14)" }}
          className="pointer-events-none absolute -right-6 -top-6 select-none font-serif text-[9rem] font-light italic leading-none text-transparent sm:text-[13rem] lg:text-[17rem]"
        >
          Team
        </span>
        {/* Champagne glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_45%_at_15%_20%,rgba(216,200,181,0.12),transparent_70%)]"
        />

        <div className="relative">
          <FadeUp>
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6 lg:mb-16">
              <div className="max-w-2xl">
                <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-sand">
                  <span className="h-px w-10 bg-taupe" />
                  Our medical team
                </p>
                <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-beige sm:text-5xl lg:text-[3.6rem]">
                  Meet the people{" "}
                  <span className="italic text-sand">behind your care.</span>
                </h2>
              </div>
              <p className="hidden items-center gap-3 text-sm tracking-wide text-sand/70 lg:flex">
                Hover to meet each specialist
                <span className="h-px w-10 bg-sand/50" />
              </p>
            </div>
          </FadeUp>

          {specialists.length === 0 ? (
            <p className="rounded-2xl border border-cream/15 px-6 py-10 text-center text-taupe-light">
              Our team profiles are coming soon.
            </p>
          ) : (
            <>
              {/* Desktop: expanding panels */}
              <div className="hidden h-[640px] gap-4 lg:flex">
                {specialists.map((s, i) => {
                  const isActive = active === i;
                  return (
                    <article
                      key={s.id}
                      tabIndex={0}
                      onMouseEnter={() => setActive(i)}
                      onFocus={() => setActive(i)}
                      onClick={() => setActive(i)}
                      aria-label={`${s.name}, ${s.role}`}
                      style={{ flexGrow: isActive ? 3.4 : 1, flexBasis: 0 }}
                      className={`relative min-w-0 cursor-pointer overflow-hidden border border-sand/30 outline-none transition-[flex-grow] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:border-sand motion-reduce:transition-none ${
                        i % 2 === 0 ? LEAF : LEAF_MIRROR
                      }`}
                    >
                      <Image
                        src={s.image}
                        alt={s.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        className={`object-cover object-top transition-all duration-[800ms] motion-reduce:transition-none ${
                          isActive
                            ? "scale-100 brightness-100 grayscale-0"
                            : "scale-110 brightness-[0.5] grayscale-[45%]"
                        }`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-deep-brown via-deep-brown/80 to-deep-brown/35"
                      />

                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-7 -translate-x-1/2 rounded-full bg-deep-brown/60 px-3.5 py-0.5 font-serif text-3xl font-light italic text-cream backdrop-blur-sm"
                      >
                        {pad(i + 1)}
                      </span>

                      {/* Collapsed state: vertical name */}
                      <span
                        aria-hidden="true"
                        className={`absolute bottom-8 left-1/2 -translate-x-1/2 font-serif text-3xl text-cream transition-opacity duration-500 [writing-mode:vertical-rl] rotate-180 ${
                          isActive ? "opacity-0" : "opacity-100 delay-300"
                        }`}
                      >
                        {s.name}
                      </span>

                      {/* Expanded state: full details */}
                      <div
                        className={`absolute bottom-0 left-0 w-[min(520px,100%)] min-w-[440px] p-10 transition-all duration-500 motion-reduce:transition-none ${
                          isActive
                            ? "translate-y-0 opacity-100 delay-300"
                            : "pointer-events-none translate-y-5 opacity-0"
                        }`}
                      >
                        <span className="inline-block rounded-full border border-cream/25 bg-deep-brown/40 px-4 py-1.5 text-xs tracking-wide text-sand backdrop-blur-md">
                          {s.credentials}
                        </span>
                        <h3 className="mt-4 font-serif text-5xl font-light leading-[1.05] text-beige">
                          {s.name}
                        </h3>
                        <p className="mt-2 font-serif text-xl italic text-sand">
                          {s.role}
                        </p>
                        <p className="mt-5 line-clamp-5 text-sm leading-[1.7] text-taupe-light">
                          {s.bio}
                        </p>
                        <p className="mt-5 flex items-center gap-3 text-sm tracking-wide text-cream">
                          <span className="h-px w-8 bg-sand" />
                          {s.specialty}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Mobile and tablet: stacked cards */}
              <div className="space-y-12 lg:hidden">
                {specialists.map((s, i) => (
                  <article key={s.id}>
                    <div
                      className={`relative aspect-[4/5] w-full overflow-hidden border border-sand/30 ${
                        i % 2 === 0 ? LEAF : LEAF_MIRROR
                      }`}
                    >
                      <Image
                        src={s.image}
                        alt={s.name}
                        fill
                        sizes="(max-width: 1024px) 100vw, 45vw"
                        className="object-cover object-top"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-deep-brown/85 via-deep-brown/25 to-deep-brown/25"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-deep-brown/60 px-3 py-0.5 font-serif text-2xl font-light italic text-cream backdrop-blur-sm"
                      >
                        {pad(i + 1)}
                      </span>
                      <span className="absolute bottom-4 left-1/2 max-w-[85%] -translate-x-1/2 truncate rounded-full border border-cream/25 bg-deep-brown/75 px-4 py-1.5 text-xs tracking-wide text-cream backdrop-blur-md">
                        {s.specialty}
                      </span>
                    </div>
                    <div className="mt-6 px-1">
                      <p className="text-xs tracking-wide text-sand">
                        {s.credentials}
                      </p>
                      <h3 className="mt-2 font-serif text-3xl font-light text-beige">
                        {s.name}
                      </h3>
                      <p className="mt-1 font-serif text-lg italic text-sand">
                        {s.role}
                      </p>
                      <p className="mt-4 text-sm leading-[1.7] text-taupe-light">
                        {s.bio}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}