"use client";

import React, { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import {
  products,
  PRODUCT_CATEGORIES,
  ProductCategory,
  Product,
} from "@/data/products";
import { useCart } from "@/context/CartContext";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

export function OnlineStore() {
  const [activeCategory, setActiveCategory] = useState<
    "All Formulations" | ProductCategory
  >("All Formulations");
  const [addedId, setAddedId] = useState<string | null>(null);
  const { addItem } = useCart();

  const filtered =
    activeCategory === "All Formulations"
      ? products
      : products.filter((p) => p.category === activeCategory);

  const handleAdd = (product: Product) => {
    addItem(product);
    setAddedId(product.id);
    setTimeout(() => {
      setAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  return (
    <section id="store" className="bg-cream py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8 mb-12">
          <SectionHeader
            eyebrow="CLINICAL DISPENSARY"
            title="Skincare &amp; Haircare Formulations"
            subtitle="Medical-grade actives formulated to extend your in-clinic results and fortify the epidermal and follicular barrier."
          />

          {/* Store Filter Bar */}
          <div
            role="tablist"
            aria-label="Product categories"
            className="flex flex-wrap gap-2"
          >
            {PRODUCT_CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`relative px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 cursor-pointer ${
                    isActive
                      ? "text-charcoal"
                      : "text-muted-ink hover:text-charcoal"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="storeFilterPill"
                      transition={{ duration: 0.35, ease: LUXURY_EASE }}
                      className="absolute inset-0 bg-sand -z-10"
                    />
                  )}
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((product, index) => {
            const isAdded = addedId === product.id;
            return (
              <motion.article
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.65,
                  delay: (index % 3) * 0.08,
                  ease: LUXURY_EASE,
                }}
                className="group flex flex-col justify-between bg-white border border-border-warm p-5 transition-colors duration-300 hover:border-taupe"
              >
                <div>
                  {/* Studio Product Frame */}
                  <div className="relative aspect-[4/4] w-full overflow-hidden bg-beige mb-5">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute top-3 left-3 bg-cream/90 backdrop-blur-sm px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                      {product.volume}
                    </span>
                  </div>

                  <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                    {product.activeCallout}
                  </p>
                  <div className="mt-1.5 flex items-baseline justify-between gap-3">
                    <h3 className="font-serif text-xl font-normal text-charcoal">
                      {product.name}
                    </h3>
                    <span className="text-sm font-medium text-charcoal shrink-0">
                      ${product.price}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs sm:text-sm text-muted-ink leading-[1.65]">
                    {product.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleAdd(product)}
                  className={`mt-6 w-full inline-flex items-center justify-center gap-2 py-3.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-all duration-300 cursor-pointer ${
                    isAdded
                      ? "bg-taupe text-cream"
                      : "bg-deep-brown text-cream hover:bg-taupe-dark"
                  }`}
                >
                  {isAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.25} />
                      Add to Bag
                    </>
                  )}
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
