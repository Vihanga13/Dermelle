import React from "react";
import { MapPin, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";

const MAPS_LINK =
  "https://www.google.com/maps/search/?api=1&query=No.+688,+Pannipitiya+Road,+Thalawathugoda+10116,+Sri+Lanka";

export function LocationAndHoursSection() {
  return (
    <section className="border-t border-border-warm bg-beige py-16 lg:py-20">
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-border-warm">
          {/* Address */}
          <div className="md:pr-10">
            <MapPin className="h-5 w-5 text-taupe-dark" strokeWidth={1.25} />
            <p className="mt-5 text-sm tracking-wide text-taupe-dark">
              Clinic address
            </p>
            <p className="mt-2 font-serif text-2xl leading-snug text-charcoal">
              No. 688, Pannipitiya Road
              <br />
              Thalawathugoda 10116, Sri Lanka
            </p>
            <a
              href={MAPS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 border-b border-taupe pb-0.5 text-sm text-charcoal transition-colors hover:border-charcoal hover:text-taupe-dark"
            >
              Open in Google Maps
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.25} />
            </a>
          </div>

          {/* Hours and contact */}
          <div className="md:px-10">
            <Clock className="h-5 w-5 text-taupe-dark" strokeWidth={1.25} />
            <p className="mt-5 text-sm tracking-wide text-taupe-dark">
              Hours and direct line
            </p>
            <p className="mt-2 font-serif text-2xl leading-snug text-charcoal">
              Monday to Saturday
              <br />
              09:00 to 19:00
            </p>
            <p className="mt-5 space-y-1 text-sm text-charcoal">
              <a
                href="tel:+94764490954"
                className="block transition-colors hover:text-taupe-dark"
              >
                +94 76 449 0954
              </a>
              <a
                href="mailto:dermellesl@gmail.com"
                className="block transition-colors hover:text-taupe-dark"
              >
                dermellesl@gmail.com
              </a>
            </p>
          </div>

          {/* Standards */}
          <div className="md:pl-10">
            <ShieldCheck
              className="h-5 w-5 text-taupe-dark"
              strokeWidth={1.25}
            />
            <p className="mt-5 text-sm tracking-wide text-taupe-dark">
              Clinical standards
            </p>
            <p className="mt-2 font-serif text-2xl leading-snug text-charcoal">
              Evidence-based aesthetic dermatology
            </p>
            <p className="mt-3 text-sm leading-[1.7] text-muted-ink">
              Medical-grade protocols and sterility.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}