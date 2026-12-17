"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, Menu, X, ArrowRight, User } from "lucide-react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
} from "framer-motion";
import { useCart } from "@/context/CartContext";
import { useBooking } from "@/context/BookingContext";
import { LUXURY_EASE } from "@/components/ui/MotionPrimitives";
import { InstagramIcon, FacebookIcon } from "@/components/ui/SocialIcons";

/**
 * Header: "The floating pill"
 * ------------------------------------------------------------------
 *  - the navbar is a detached, rounded capsule that floats over the
 *    page instead of a full-width bar
 *  - a dark pill sits behind the current page and glides to whichever
 *    link you hover, then glides back when you leave
 *  - it slides away when you scroll down and returns when you scroll
 *    up, so it never covers content you are reading
 *  - mobile: the capsule stays, and the menu opens as a full-screen
 *    chocolate circle growing from the menu button
 *  - the strip around the capsule is transparent and ignores clicks,
 *    and it still takes up its own space, so page content does not
 *    need extra top padding
 *  - the logo file and its proportions are untouched
 */

// Routes follow the brief: /, /services, /about, /shop, /contact.
// If your project uses different folders, change only the hrefs.
const navLinks = [
  { label: "Home", href: "/" },
  { label: "Treatments", href: "/services" },
  { label: "Our Clinic", href: "/about" },
  { label: "Shop", href: "/shop" },
  { label: "Contact", href: "/contact" },
];

const isActivePath = (pathname: string, href: string) =>
  href === "/" ? pathname === "/" : pathname.startsWith(href);

export function Header() {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const { openBooking } = useBooking();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [isCustomer, setIsCustomer] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/logout")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data) => {
        if (active) {
          setIsCustomer(data?.user?.role === "CUSTOMER");
        }
      })
      .catch(() => {
        if (active) setIsCustomer(false);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const lastY = useRef(0);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => {
    const diff = y - lastY.current;
    if (y < 80) setHidden(false);
    else if (diff > 6) setHidden(true);
    else if (diff < -6) setHidden(false);
    lastY.current = y;
    setScrolled(y > 24);
  });

  const activeHref =
    navLinks.find((l) => isActivePath(pathname, l.href))?.href ?? null;
  // The dark pill rests on the current page and follows the hover
  const pillTarget = hovered ?? activeHref;

  // Close the menu on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Escape to close, and stop the page scrolling behind the overlay
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <>
      <header className="pointer-events-none sticky top-0 z-40 flex justify-center px-4 pb-2 pt-4 sm:px-6">
        <motion.div
          animate={{ y: hidden ? "-140%" : 0, opacity: hidden ? 0 : 1 }}
          transition={{ duration: 0.5, ease: LUXURY_EASE }}
          onFocusCapture={() => setHidden(false)}
          className={`pointer-events-auto grid w-full max-w-[1180px] grid-cols-[auto_1fr_auto] items-center gap-4 rounded-full border border-cream/15 py-1.5 pl-5 pr-2.5 backdrop-blur-xl transition-[background-color,box-shadow] duration-500 ${
            scrolled
              ? "bg-deep-brown/95 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.55)]"
              : "bg-deep-brown/85 shadow-[0_6px_24px_-14px_rgba(0,0,0,0.4)]"
          }`}
        >
          {/* Logo */}
          <Link
            href="/"
            aria-label="DERMELLE Home"
            className="flex items-center transition-opacity duration-300 hover:opacity-80"
          >
            <Image
              src="/images/dermelle-logo-light.png"
              alt="DERMELLE"
              width={793}
              height={750}
              priority
              className="h-12 w-auto object-contain sm:h-14"
            />
          </Link>

          {/* Desktop navigation, centred */}
          <nav
            aria-label="Primary Navigation"
            onMouseLeave={() => setHovered(null)}
            className="hidden items-center justify-center gap-0.5 lg:flex"
          >
            {navLinks.map((link) => {
              const active = isActivePath(pathname, link.href);
              const underPill = pillTarget === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => setHovered(link.href)}
                  onFocus={() => setHovered(link.href)}
                  onBlur={() => setHovered(null)}
                  className={`relative z-0 rounded-full px-5 py-2.5 text-sm tracking-wide transition-colors duration-300 ${
                    underPill ? "text-deep-brown font-medium" : "text-taupe-light hover:text-cream"
                  }`}
                >
                  {underPill && (
                    <motion.span
                      layoutId="navPill"
                      transition={{ duration: 0.45, ease: LUXURY_EASE }}
                      className="absolute inset-0 -z-10 rounded-full bg-beige"
                    />
                  )}
                  {link.label}
                </Link>
              );
            })}
          </nav>
          {/* Spacer so the grid stays balanced on mobile */}
          <span className="lg:hidden" aria-hidden="true" />

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link
              href={isCustomer ? "/account" : "/login"}
              aria-label={isCustomer ? "My Account" : "Patient Login"}
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-cream/90 transition-colors duration-300 hover:bg-cream/10 hover:text-cream sm:inline-flex"
            >
              <User className="h-4 w-4" strokeWidth={1.25} />
              <span>{isCustomer ? "My Account" : "Sign In"}</span>
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag with ${totalItems} items`}
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-cream transition-colors duration-300 hover:bg-cream/10"
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.25} />
              {totalItems > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-beige px-1 text-[10px] font-medium text-deep-brown">
                  {totalItems}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openBooking()}
              className="group hidden cursor-pointer items-center gap-2 rounded-full bg-beige px-5 py-2.5 text-sm font-medium tracking-wide text-deep-brown transition-colors duration-300 hover:bg-cream sm:inline-flex"
            >
              Book consultation
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={1.25}
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-beige text-deep-brown transition-colors duration-300 hover:bg-cream lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.25} />
            </button>
          </div>
        </motion.div>
      </header>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "circle(0px at calc(100% - 44px) 48px)" }}
            animate={{ clipPath: "circle(2400px at calc(100% - 44px) 48px)" }}
            exit={{ clipPath: "circle(0px at calc(100% - 44px) 48px)" }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-deep-brown text-cream lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_20%_15%,rgba(216,200,181,0.14),transparent_70%)]"
            />

            {/* Top bar */}
            <div className="relative flex h-24 shrink-0 items-center justify-between px-6">
              <span className="text-sm tracking-wide text-sand">Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-cream/25 text-cream transition-colors hover:bg-cream/10"
              >
                <X className="h-5 w-5" strokeWidth={1.25} />
              </button>
            </div>

            {/* Links */}
            <nav
              aria-label="Mobile Navigation"
              className="relative flex flex-1 flex-col justify-center px-6 py-4"
            >
              {navLinks.map((link, idx) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.7,
                      delay: 0.25 + idx * 0.07,
                      ease: LUXURY_EASE,
                    }}
                    className="border-b border-cream/10"
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-baseline gap-4 py-4"
                    >
                      <span className="w-6 font-serif text-sm italic text-taupe-light">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`font-serif text-4xl font-light leading-none transition-colors duration-300 sm:text-5xl ${
                          active
                            ? "italic text-sand"
                            : "text-beige group-hover:text-sand"
                        }`}
                      >
                        {link.label}
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            {/* Menu footer */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.7, ease: LUXURY_EASE }}
              className="relative shrink-0 px-6 pb-8 pt-4"
            >
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openBooking();
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-cream py-4 text-sm font-medium tracking-wide text-deep-brown transition-colors duration-300 hover:bg-sand"
              >
                Book consultation
                <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
              </button>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <Link
                  href={isCustomer ? "/account" : "/login"}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full border border-cream/25 py-3 text-xs font-medium uppercase tracking-wider text-cream hover:bg-cream/10"
                >
                  <User className="h-3.5 w-3.5" strokeWidth={1.25} />
                  {isCustomer ? "My Account" : "Patient Login"}
                </Link>
                <Link
                  href="/doctor/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center rounded-full border border-cream/25 py-3 text-xs font-medium uppercase tracking-wider text-sand hover:bg-cream/10"
                >
                  Doctor Portal
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-taupe-light">
                <div className="space-y-1">
                  <a
                    href="tel:+94764490954"
                    className="block transition-colors hover:text-sand"
                  >
                    +94 76 449 0954
                  </a>
                  <a
                    href="mailto:dermellesl@gmail.com"
                    className="block transition-colors hover:text-sand"
                  >
                    dermellesl@gmail.com
                  </a>
                </div>
                <div className="flex items-center gap-4">
                  <a
                    href="https://www.instagram.com/dermellesl/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="text-sand transition-colors hover:text-cream"
                  >
                    <InstagramIcon className="h-5 w-5" />
                  </a>
                  <a
                    href="https://www.facebook.com/dermellesl/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="text-sand transition-colors hover:text-cream"
                  >
                    <FacebookIcon className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}