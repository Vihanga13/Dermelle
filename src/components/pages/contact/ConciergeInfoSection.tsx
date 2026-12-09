import React from "react";
import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { InstagramIcon, FacebookIcon } from "@/components/ui/SocialIcons";

/**
 * Concierge info: quiet, tappable contact list
 * ------------------------------------------------------------------
 *  - heading in the same style as the rest of the site
 *  - each contact detail is one large serif row with a leaf-shaped
 *    icon badge; the badge fills and an arrow nudges on hover
 *  - the address now opens Google Maps, phone and email open the
 *    phone and mail apps
 *  - no animation code, so it stays a plain server component
 *  - keeps the lg:col-span-5 wrapper so it still sits in your grid
 */

const BADGE =
  "rounded-bl-lg rounded-br-[1.3rem] rounded-tl-[1.3rem] rounded-tr-lg";

const MAPS_LINK =
  "https://www.google.com/maps/search/?api=1&query=No.+688,+Pannipitiya+Road,+Thalawathugoda+10116,+Sri+Lanka";

type RowProps = {
  href: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  children: React.ReactNode;
  external?: boolean;
};

function ContactRow({ href, icon: Icon, label, children, external }: RowProps) {
  return (
    <a
      href={href}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : undefined)}
      className="group flex items-center gap-5 border-b border-border-warm py-6"
    >
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center border border-border-warm bg-beige/70 text-taupe-dark transition-colors duration-300 group-hover:bg-deep-brown group-hover:text-cream ${BADGE}`}
      >
        <Icon className="h-5 w-5" strokeWidth={1.25} />
      </span>
      <span className="flex-1">
        <span className="block text-sm tracking-wide text-taupe-dark">
          {label}
        </span>
        <span className="mt-1 block font-serif text-xl leading-snug text-charcoal sm:text-2xl">
          {children}
        </span>
      </span>
      <ArrowUpRight
        className="h-5 w-5 shrink-0 text-taupe transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-charcoal"
        strokeWidth={1.25}
      />
    </a>
  );
}

export function ConciergeInfoSection() {
  return (
    <div className="lg:col-span-5">
      <p className="mb-4 flex items-center gap-3 text-sm tracking-wide text-taupe-dark">
        <span className="h-px w-10 bg-taupe" />
        Private concierge
      </p>
      <h2 className="font-serif text-4xl font-light leading-[1.06] tracking-[-0.02em] text-charcoal sm:text-5xl">
        Speak with our{" "}
        <span className="italic text-taupe-dark">clinical team.</span>
      </h2>
      <p className="mt-5 max-w-md text-sm leading-[1.75] text-muted-ink sm:text-base">
        Whether you are inquiring about a specific skin or hair protocol,
        post-procedure care, or private scheduling, our concierge responds
        within two business hours.
      </p>

      <div className="mt-10 border-t border-border-warm">
        <ContactRow
          href={MAPS_LINK}
          icon={MapPin}
          label="Thalawathugoda clinic"
          external
        >
          No. 688, Pannipitiya Road,
          <br />
          Thalawathugoda 10116, Sri Lanka
        </ContactRow>

        <ContactRow href="tel:+94764490954" icon={Phone} label="Direct line">
          +94 76 449 0954
        </ContactRow>

        <ContactRow
          href="mailto:dermellesl@gmail.com"
          icon={Mail}
          label="Concierge email"
        >
          dermellesl@gmail.com
        </ContactRow>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <a
          href="https://www.instagram.com/dermellesl/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-taupe/60 px-5 py-2.5 text-sm tracking-wide text-charcoal transition-colors duration-300 hover:bg-beige"
        >
          <InstagramIcon className="h-4 w-4 text-taupe-dark" />
          Instagram
        </a>
        <a
          href="https://www.facebook.com/dermellesl/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-taupe/60 px-5 py-2.5 text-sm tracking-wide text-charcoal transition-colors duration-300 hover:bg-beige"
        >
          <FacebookIcon className="h-4 w-4 text-taupe-dark" />
          Facebook
        </a>
      </div>
    </div>
  );
}