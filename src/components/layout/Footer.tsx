"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/ui/SocialIcons";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-deep-brown text-cream pt-20 pb-12">
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-espresso">
          {/* Brand & Address */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="DERMELLE Home"
              className="inline-block transition-opacity duration-300 hover:opacity-85"
            >
              <Image
                src="/images/dermelle-logo-light.png"
                alt="DERMELLE"
                width={793}
                height={750}
                className="h-20 sm:h-24 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-sm text-sm text-taupe-light leading-[1.65]">
              Advanced Aesthetic Skin &amp; Hair Clinic. Evidence-based
              dermatology, cellular rejuvenation, and regenerative trichology.
            </p>
            <div className="mt-6 space-y-1 text-xs text-taupe-light">
              <p>No. 688, Pannipitiya Road, Thalawathugoda 10116, Sri Lanka</p>
              <p>Mon – Sat · 09:00 – 19:00</p>
              <p>
                <a
                  href="mailto:dermellesl@gmail.com"
                  className="transition-colors duration-300 hover:text-cream"
                >
                  dermellesl@gmail.com
                </a>
                {" · "}
                <a
                  href="tel:+94764490954"
                  className="transition-colors duration-300 hover:text-cream"
                >
                  +94 76 449 0954
                </a>
              </p>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <a
                href="https://www.instagram.com/dermellesl/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DERMELLE on Instagram"
                className="inline-flex items-center gap-1.5 text-xs text-taupe-light transition-colors duration-300 hover:text-cream"
              >
                <InstagramIcon className="h-4 w-4" />
                <span>Instagram</span>
              </a>
              <a
                href="https://www.facebook.com/dermellesl/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="DERMELLE on Facebook"
                className="inline-flex items-center gap-1.5 text-xs text-taupe-light transition-colors duration-300 hover:text-cream"
              >
                <FacebookIcon className="h-4 w-4" />
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe mb-4">
              Clinic &amp; Dispensary
            </p>
            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  href="/treatments"
                  className="text-taupe-light transition-colors duration-300 hover:text-cream"
                >
                  Treatment Menu
                </Link>
              </li>
              <li>
                <Link
                  href="/approach"
                  className="text-taupe-light transition-colors duration-300 hover:text-cream"
                >
                  Clinical Philosophy &amp; Specialists
                </Link>
              </li>
              <li>
                <Link
                  href="/clinic"
                  className="text-taupe-light transition-colors duration-300 hover:text-cream"
                >
                  Our Clinic
                </Link>
              </li>
              <li>
                <Link
                  href="/store"
                  className="text-taupe-light transition-colors duration-300 hover:text-cream"
                >
                  Skincare &amp; Hair Store
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-taupe-light transition-colors duration-300 hover:text-cream"
                >
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4">
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe mb-4">
              The Clinical Journal
            </p>
            <p className="text-sm text-taupe-light leading-[1.65] mb-5">
              Receive seasonal skin-barrier notes, private protocol previews,
              and new formulation releases.
            </p>
            {subscribed ? (
              <div className="flex items-center gap-2 bg-espresso px-4 py-3.5 text-xs text-beige border border-taupe/30">
                <Check className="h-4 w-4 text-taupe" strokeWidth={1.25} />
                Thank you. You are subscribed to The Clinical Journal.
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address for newsletter"
                  className="w-full bg-espresso border border-taupe/25 px-4 py-3 text-sm text-cream placeholder:text-taupe-light/60 focus:outline-none focus:border-taupe"
                />
                <button
                  type="submit"
                  aria-label="Subscribe"
                  className="bg-taupe px-5 py-3 text-cream transition-colors duration-300 hover:bg-taupe-dark cursor-pointer shrink-0"
                >
                  <ArrowRight className="h-4 w-4" strokeWidth={1.25} />
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] uppercase tracking-[0.12em] text-taupe-light">
          <p>© 2026 DERMELLE Clinic. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href="/login"
              className="transition-colors duration-300 hover:text-cream"
            >
              Patient Login
            </Link>
            <Link
              href="/doctor/login"
              className="transition-colors duration-300 hover:text-cream"
            >
              Doctor Portal
            </Link>
            <Link
              href="/admin/login"
              className="transition-colors duration-300 hover:text-cream"
            >
              Staff Login
            </Link>
            <span className="hidden md:inline">
              Board-Certified Dermatology &amp; Trichology
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
