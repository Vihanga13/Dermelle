"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";

const navLinks = [
  { label: "Treatments", href: "/treatments" },
  { label: "Clinical Approach", href: "/approach" },
  { label: "Our Clinic", href: "/clinic" },
  { label: "Store", href: "/store" },
  { label: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const { openBooking } = useBooking();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-cream/90 backdrop-blur-md border-b border-border-warm">
      <div className="mx-auto flex h-20 max-w-[1520px] items-center justify-between px-6 lg:px-10">
        {/* Left: Brand Logo */}
        <Link
          href="/"
          aria-label="DERMELLE Home"
          className="flex items-center transition-opacity duration-300 hover:opacity-80"
        >
          <Image
            src="/images/dermelle-navbar-logo.png"
            alt="DERMELLE"
            width={793}
            height={750}
            priority
            className="h-14 sm:h-16 w-auto object-contain"
          />
        </Link>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-10"
        >
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
                  isActive
                    ? "text-charcoal underline underline-offset-8 decoration-taupe"
                    : "text-muted-ink hover:text-charcoal"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-4 sm:gap-5">
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag with ${totalItems} items`}
            className="relative flex items-center gap-2 p-2 text-charcoal transition-colors duration-300 hover:text-taupe-dark cursor-pointer"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.25} />
            {totalItems > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-taupe px-1 text-[10px] font-medium text-cream">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => openBooking()}
            className="hidden sm:inline-flex items-center justify-center bg-deep-brown px-5 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
          >
            Book Consultation
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 text-charcoal hover:text-taupe-dark cursor-pointer"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" strokeWidth={1.25} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.25} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4, ease: LUXURY_EASE }}
            className="overflow-hidden border-t border-border-warm bg-cream lg:hidden"
          >
            <div className="flex flex-col px-6 py-6 space-y-5">
              {navLinks.map((link, idx) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: idx * 0.06,
                    ease: LUXURY_EASE,
                  }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openBooking();
                }}
                className="w-full bg-deep-brown py-3.5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer"
              >
                Book Consultation
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
