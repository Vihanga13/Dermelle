"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Check, Plus } from "lucide-react";
import {
  products,
  PRODUCT_CATEGORIES,
  ProductCategory,
  Product,
} from "@/data/products";
import { useCart } from "@/context/CartContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Online store: "The apothecary"
 * ------------------------------------------------------------------
 *  - filters are a serif menu with live counts and a sliding underline
 *  - the first product of any filter becomes a dark, full-width
 *    feature card, so the shelf always opens with a statement
 *  - the rest are leaf-shaped (mirrored on alternate cards) with a
 *    round price seal overlapping the photo edge
 *  - columns are staggered for rhythm; changing the filter replays
 *    the entrance
 *  - one clear add-to-bag action per product, with a drawn underline
 */

const LEAF =
  "rounded-tl-[130px] rounded-br-[130px] rounded-tr-2xl rounded-bl-2xl";
const LEAF_MIRROR =
  "rounded-tr-[130px] rounded-bl-[130px] rounded-tl-2xl rounded-br-2xl";

// Sample data is in dollars. Change this one line when the clinic
// supplies real LKR prices, e.g. `Rs ${n.toLocaleString("en-LK")}`.
const formatPrice = (n: number) => `$${n}`;

const pad = (n: number) => String(n).padStart(2, "0");

type AllOrCategory = "All Formulations" | ProductCategory;

export function OnlineStore() {
  const [activeCategory, setActiveCategory] =
    useState<AllOrCategory>("All Formulations");
  const [addedId, setAddedId] = useState<string | null>(null);
  const { addItem } = useCart();

  const filtered =
    activeCategory === "All Formulations"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const countFor = (c: AllOrCategory) =>
    c === "All Formulations"
      ? products.length
      : products.filter((p) => p.category === c).length;

  const handleAdd = (product: Product) => {
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  const [feature, ...rest] = filtered;

  return (
    <section
      id="store"
      className="relative overflow-hidden border-t border-border-warm bg-cream py-20 lg:py-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-[32rem] w-[32rem] rounded-full bg-sand/40 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1520px] px-6 lg:px-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.9, ease: LUXURY_EASE }}
          className="mb-12 max-w-3xl"
        >
          <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-taupe-dark">
            <span className="h-px w-10 bg-taupe" />
            Clinical dispensary
          </p>
          <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-[-0.02em] text-charcoal sm:text-5xl lg:text-[3.8rem]">
            Take the clinic{" "}
            <span className="italic text-taupe-dark">home with you.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-[1.7] text-muted-ink">
            Medical-grade actives formulated to extend your in-clinic results
            and fortify the epidermal and follicular barrier.
          </p>
        </motion.div>

        {/* Serif menu filter */}
        <div
          role="tablist"
          aria-label="Product categories"
          className="mb-14 flex gap-8 overflow-x-auto border-b border-border-warm pb-px [scrollbar-width:none] lg:mb-16 lg:gap-12 [&::-webkit-scrollbar]:hidden"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap pb-4 font-serif text-xl transition-colors duration-300 sm:text-2xl ${
                  isActive
                    ? "text-charcoal"
                    : "text-taupe hover:text-charcoal"
                }`}
              >
                {category}
                <sup className="ml-1.5 font-sans text-xs text-taupe-dark">
                  {countFor(category)}
                </sup>
                {isActive && (
                  <motion.span
                    layoutId="storeFilterUnderline"
                    transition={{ duration: 0.45, ease: LUXURY_EASE }}
                    className="absolute -bottom-px left-0 h-[2px] w-full bg-deep-brown"
                  />
                )}
              </button>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-border-warm bg-white px-6 py-16 text-center">
            <p className="font-serif text-2xl text-charcoal">
              Nothing on this shelf yet.
            </p>
            <p className="mt-2 text-sm text-muted-ink">
              Try another category while we stock it.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory("All Formulations")}
              className="mt-6 cursor-pointer rounded-full border border-taupe px-6 py-3 text-sm font-medium tracking-wide text-charcoal transition-colors hover:bg-beige"
            >
              View all formulations
            </button>
          </div>
        ) : (
          <div key={activeCategory}>
            {/* Feature card */}
            <motion.article
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: LUXURY_EASE }}
              className="group relative mb-16 grid overflow-hidden rounded-[2rem] bg-deep-brown text-cream lg:mb-24 lg:grid-cols-2"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_80%_20%,rgba(216,200,181,0.14),transparent_70%)]"
              />

              <div className="relative p-6 lg:p-10">
                <div
                  className={`relative aspect-[4/3] w-full overflow-hidden border border-sand/30 bg-espresso lg:aspect-auto lg:h-full lg:min-h-[420px] ${LEAF}`}
                >
                  <Image
                    src={feature.image}
                    alt={feature.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                  />
                  <span className="absolute bottom-4 left-4 rounded-full border border-cream/25 bg-deep-brown/75 px-4 py-1.5 text-xs tracking-wide text-cream backdrop-blur-md">
                    {feature.volume}
                  </span>
                </div>
              </div>

              <div className="relative flex flex-col justify-center p-8 pt-2 lg:p-14">
                <p className="mb-5 flex items-center gap-3 text-sm tracking-wide text-sand">
                  <span className="h-px w-10 bg-taupe" />
                  Featured
                </p>
                <span className="mb-4 inline-block w-fit rounded-full border border-cream/20 px-4 py-1.5 text-xs tracking-wide text-sand">
                  {feature.activeCallout}
                </span>
                <h3 className="font-serif text-4xl font-light leading-[1.05] text-beige sm:text-5xl">
                  {feature.name}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-[1.75] text-taupe-light sm:text-base">
                  {feature.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-6">
                  <span className="font-serif text-5xl font-light text-cream">
                    {formatPrice(feature.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAdd(feature)}
                    className="group/btn relative inline-flex cursor-pointer items-center gap-3 overflow-hidden rounded-full bg-cream px-8 py-4 text-sm font-medium tracking-wide text-deep-brown"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 -translate-x-full bg-sand transition-transform duration-500 ease-out group-hover/btn:translate-x-0"
                    />
                    <span className="relative inline-flex items-center gap-3">
                      {addedId === feature.id ? (
                        <>
                          <Check className="h-4 w-4" strokeWidth={1.5} />
                          Added to bag
                        </>
                      ) : (
                        <>
                          Add to bag
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                            strokeWidth={1.25}
                          />
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </div>
            </motion.article>

            {/* Product grid */}
            {rest.length > 0 && (
              <div className="grid grid-cols-1 items-start gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-12">
                {rest.map((product, index) => {
                  const isAdded = addedId === product.id;
                  const isMirror = index % 2 === 1;
                  return (
                    <motion.article
                      key={product.id}
                      initial={{ opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.8,
                        delay: (index % 3) * 0.1,
                        ease: LUXURY_EASE,
                      }}
                      className={`group ${index % 3 === 1 ? "lg:mt-14" : ""}`}
                    >
                      {/* Photo with overlapping price seal */}
                      <div className="relative">
                        <div
                          className={`relative aspect-[4/5] w-full overflow-hidden border border-taupe/30 bg-beige ${
                            isMirror ? LEAF_MIRROR : LEAF
                          }`}
                        >
                          <Image
                            src={product.image}
                            alt={product.name}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            className="object-cover transition-transform duration-[900ms] group-hover:scale-105"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-deep-brown/35 via-transparent to-transparent"
                          />
                          <span
                            className={`absolute top-4 rounded-full border border-cream/30 bg-cream/90 px-3.5 py-1 text-xs tracking-wide text-charcoal backdrop-blur-md ${
                              isMirror ? "left-4" : "right-4"
                            }`}
                          >
                            {product.volume}
                          </span>
                          <span
                            aria-hidden="true"
                            className={`absolute bottom-4 rounded-full bg-deep-brown/75 px-3 py-0.5 font-serif text-lg font-light italic text-cream backdrop-blur-md ${
                              isMirror ? "right-4" : "left-4"
                            }`}
                          >
                            {pad(index + 2)}
                          </span>
                        </div>

                        <span
                          className={`absolute -bottom-6 grid h-[4.25rem] min-w-[4.25rem] place-items-center rounded-full bg-deep-brown px-3 font-serif text-lg text-cream shadow-xl transition-transform duration-500 group-hover:-translate-y-1 group-hover:rotate-[-6deg] ${
                            isMirror ? "left-6" : "right-6"
                          }`}
                        >
                          {formatPrice(product.price)}
                        </span>
                      </div>

                      {/* Details */}
                      <div className="mt-11 px-1">
                        <p className="text-xs tracking-wide text-taupe-dark">
                          {product.activeCallout}
                        </p>
                        <h3 className="mt-1.5 font-serif text-2xl font-normal leading-snug text-charcoal sm:text-[1.7rem]">
                          {product.name}
                        </h3>
                        <p className="mt-3 line-clamp-3 text-sm leading-[1.7] text-muted-ink">
                          {product.description}
                        </p>

                        <button
                          type="button"
                          onClick={() => handleAdd(product)}
                          className="group/add relative mt-5 inline-flex cursor-pointer items-center gap-2 pb-1.5 text-sm font-medium tracking-wide text-charcoal"
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-4 w-4" strokeWidth={1.5} />
                              Added to bag
                            </>
                          ) : (
                            <>
                              <Plus className="h-4 w-4" strokeWidth={1.25} />
                              Add to bag
                            </>
                          )}
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 h-px w-full bg-taupe/50"
                          />
                          <span
                            aria-hidden="true"
                            className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 bg-deep-brown transition-transform duration-500 ease-out group-hover/add:scale-x-100"
                          />
                        </button>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}