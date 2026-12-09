"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, Plus, Search } from "lucide-react";
import {
  products,
  PRODUCT_CATEGORIES,
  ProductCategory,
  Product,
} from "@/data/products";
import { useCart } from "@/context/CartContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

/**
 * Online store: split layout
 * ------------------------------------------------------------------
 *  - left: a sticky side panel with the heading, a search field and a
 *    vertical category list (a sideways scroll row on mobile)
 *  - right: a two-column product grid where every second product sits
 *    lower, so the shelf reads as a staggered gallery, not a table
 *  - cards are borderless: portrait photo, name and price, one line of
 *    detail and a single add-to-bag link
 *  - no hover transforms on animated elements, so nothing fights
 *    Framer Motion
 */

// Sample data is in dollars. Change this one line when the clinic
// supplies real LKR prices, e.g. `Rs ${n.toLocaleString("en-LK")}`.
const formatPrice = (n: number) => `$${n}`;

type AllOrCategory = "All Formulations" | ProductCategory;

export function OnlineStore() {
  const [activeCategory, setActiveCategory] =
    useState<AllOrCategory>("All Formulations");
  const [query, setQuery] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);
  const { addItem } = useCart();

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const q = query.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const inCategory =
      activeCategory === "All Formulations" || p.category === activeCategory;
    const matches =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.activeCallout.toLowerCase().includes(q);
    return inCategory && matches;
  });

  const countFor = (c: AllOrCategory) =>
    c === "All Formulations"
      ? products.length
      : products.filter((p) => p.category === c).length;

  const handleAdd = (product: Product) => {
    addItem(product);
    setAddedId(product.id);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAddedId(null), 1400);
  };

  const reset = () => {
    setActiveCategory("All Formulations");
    setQuery("");
  };

  return (
    <section
      id="store"
      className="border-t border-border-warm bg-cream py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Side panel */}
          <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <p className="mb-3 flex items-center gap-3 text-sm tracking-wide text-taupe-dark">
              <span className="h-px w-10 bg-taupe" />
              Clinical dispensary
            </p>
            <h2 className="font-serif text-4xl font-light leading-[1.08] tracking-[-0.02em] text-charcoal sm:text-5xl">
              Take the clinic{" "}
              <span className="italic text-taupe-dark">home with you.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-[1.7] text-muted-ink sm:text-base">
              Medical-grade actives formulated to extend your in-clinic results
              and fortify the epidermal and follicular barrier.
            </p>

            {/* Search */}
            <label className="mt-8 flex items-center gap-3 border-b border-taupe/60 pb-2 focus-within:border-charcoal">
              <Search
                className="h-4 w-4 shrink-0 text-taupe-dark"
                strokeWidth={1.25}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search formulations"
                aria-label="Search formulations"
                className="w-full bg-transparent text-sm text-charcoal outline-none placeholder:text-taupe"
              />
            </label>

            {/* Categories: sideways row on mobile, vertical list on desktop */}
            <div
              role="tablist"
              aria-label="Product categories"
              className="mt-8 flex gap-6 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-col lg:gap-1 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
            >
              {PRODUCT_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(category)}
                    className={`relative flex shrink-0 cursor-pointer items-baseline gap-3 whitespace-nowrap py-1.5 text-left font-serif text-xl transition-colors duration-300 lg:w-full lg:justify-between lg:py-2.5 lg:pl-5 lg:text-2xl ${
                      isActive
                        ? "text-charcoal"
                        : "text-taupe hover:text-charcoal"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="storeCategoryMark"
                        transition={{ duration: 0.35, ease: LUXURY_EASE }}
                        className="absolute bottom-0 left-0 h-px w-full bg-deep-brown lg:bottom-auto lg:left-0 lg:top-1/2 lg:h-px lg:w-3"
                      />
                    )}
                    <span>{category}</span>
                    <span className="font-sans text-xs text-taupe-dark">
                      {countFor(category)}
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Products */}
          <div className="lg:col-span-8">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-border-warm bg-white px-6 py-16 text-center">
                <p className="font-serif text-2xl text-charcoal">
                  Nothing matches that yet.
                </p>
                <p className="mt-2 text-sm text-muted-ink">
                  Try another category or search term.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-6 cursor-pointer rounded-full border border-taupe px-6 py-3 text-sm font-medium tracking-wide text-charcoal transition-colors hover:bg-beige"
                >
                  Show all formulations
                </button>
              </div>
            ) : (
              <>
                <p className="mb-8 text-sm text-taupe-dark">
                  {filtered.length}{" "}
                  {filtered.length === 1 ? "formulation" : "formulations"}
                </p>

                <div
                  key={`${activeCategory}-${q}`}
                  className="grid grid-cols-1 gap-x-8 gap-y-14 pb-0 sm:grid-cols-2 sm:pb-20 lg:gap-x-12"
                >
                  {filtered.map((product, index) => {
                    const isAdded = addedId === product.id;
                    return (
                      // Plain wrapper carries the stagger so it never
                      // conflicts with the motion transform inside.
                      <div
                        key={product.id}
                        className="sm:even:translate-y-20"
                      >
                        <motion.article
                          initial={{ opacity: 0, y: 24 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: "some" }}
                          transition={{
                            duration: 0.7,
                            delay: (index % 2) * 0.08,
                            ease: LUXURY_EASE,
                          }}
                          className="group"
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-beige">
                            <Image
                              src={product.image}
                              alt={product.name}
                              fill
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
                              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                            />
                            <span className="absolute left-3 top-3 rounded-full border border-border-warm/80 bg-cream/95 px-3 py-1 text-xs tracking-wide text-charcoal backdrop-blur-sm">
                              {product.volume}
                            </span>
                          </div>

                          <div className="mt-5">
                            <div className="flex items-baseline justify-between gap-4">
                              <h3 className="font-serif text-2xl font-normal leading-snug text-charcoal">
                                {product.name}
                              </h3>
                              <span className="shrink-0 font-serif text-xl text-charcoal">
                                {formatPrice(product.price)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs tracking-wide text-taupe-dark">
                              {product.activeCallout}
                            </p>
                            <p className="mt-3 line-clamp-2 text-sm leading-[1.7] text-muted-ink">
                              {product.description}
                            </p>

                            <button
                              type="button"
                              onClick={() => handleAdd(product)}
                              className="group/add relative mt-4 inline-flex cursor-pointer items-center gap-2 pb-1 text-sm font-medium tracking-wide text-charcoal"
                            >
                              {isAdded ? (
                                <>
                                  <Check
                                    className="h-4 w-4"
                                    strokeWidth={1.5}
                                  />
                                  Added to bag
                                </>
                              ) : (
                                <>
                                  <Plus
                                    className="h-4 w-4"
                                    strokeWidth={1.25}
                                  />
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
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}