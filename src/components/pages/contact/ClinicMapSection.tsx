import React from "react";
import { ArrowUpRight } from "lucide-react";

export function ClinicMapSection() {
  return (
    <section className="mx-auto max-w-[1520px] px-6 lg:px-10 mt-16 lg:mt-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-taupe-dark">
            CLINIC LOCATION
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-normal text-charcoal">
            Find Us in Thalawathugoda
          </h2>
        </div>
        <a
          href="https://www.google.com/maps/search/?api=1&query=No.+688,+Pannipitiya+Road,+Thalawathugoda+10116,+Sri+Lanka"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-charcoal hover:text-taupe-dark transition-colors"
        >
          Open in Google Maps
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.25} />
        </a>
      </div>

      <div className="overflow-hidden rounded-3xl border border-border-warm bg-beige">
        <iframe
          title="DERMELLE Clinic — No. 688, Pannipitiya Road, Thalawathugoda 10116, Sri Lanka"
          src="https://www.google.com/maps?q=No.+688,+Pannipitiya+Road,+Thalawathugoda+10116,+Sri+Lanka&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[360px] sm:h-[420px] w-full border-0"
          allowFullScreen
        />
      </div>
    </section>
  );
}
