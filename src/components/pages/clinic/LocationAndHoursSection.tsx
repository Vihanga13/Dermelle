import React from "react";
import { MapPin, Clock, ShieldCheck, ArrowUpRight } from "lucide-react";

export function LocationAndHoursSection() {
  return (
    <section className="bg-beige py-16 lg:py-24 border-t border-border-warm">
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          <div className="bg-cream border border-border-warm rounded-2xl p-7 flex flex-col justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-beige border border-border-warm text-taupe-dark shrink-0">
                <MapPin className="h-4 w-4" strokeWidth={1.25} />
              </span>
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                  Clinic Address
                </p>
                <p className="mt-2 text-sm text-charcoal leading-[1.65]">
                  No. 688, Pannipitiya Road
                  <br />
                  Thalawathugoda 10116, Sri Lanka
                </p>
              </div>
            </div>
            <a
              href="https://www.google.com/maps/search/?api=1&query=No.+688,+Pannipitiya+Road,+Thalawathugoda+10116,+Sri+Lanka"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark transition-colors"
            >
              Open in Google Maps
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} />
            </a>
          </div>

          <div className="bg-cream border border-border-warm rounded-2xl p-7 flex items-start gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-beige border border-border-warm text-taupe-dark shrink-0">
              <Clock className="h-4 w-4" strokeWidth={1.25} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                Hours &amp; Direct Line
              </p>
              <p className="mt-2 text-sm text-charcoal leading-[1.65]">
                Monday – Saturday · 09:00 – 19:00
              </p>
              <p className="mt-2 text-sm text-charcoal">
                <a
                  href="tel:+94764490954"
                  className="hover:text-taupe-dark transition-colors"
                >
                  +94 76 449 0954
                </a>
                <br />
                <a
                  href="mailto:dermellesl@gmail.com"
                  className="hover:text-taupe-dark transition-colors"
                >
                  dermellesl@gmail.com
                </a>
              </p>
            </div>
          </div>

          <div className="bg-cream border border-border-warm rounded-2xl p-7 flex items-start gap-4">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-beige border border-border-warm text-taupe-dark shrink-0">
              <ShieldCheck className="h-4 w-4" strokeWidth={1.25} />
            </span>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
                Clinical Standards
              </p>
              <p className="mt-2 text-sm text-charcoal leading-[1.65]">
                Evidence-Based Aesthetic Dermatology
                <br />
                Medical-Grade Protocols &amp; Sterility
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
