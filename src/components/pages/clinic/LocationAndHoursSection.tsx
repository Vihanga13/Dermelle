import React from "react";
import { MapPin, Clock, ShieldCheck } from "lucide-react";

export function LocationAndHoursSection() {
  return (
    <section className="bg-cream py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="flex items-start gap-4">
          <MapPin className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Flagship Address
            </p>
            <p className="mt-1 text-sm text-charcoal">
              No. 688, Pannipitiya Road
              <br />
              Thalawathugoda 10116, Sri Lanka
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <Clock className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Clinic Hours
            </p>
            <p className="mt-1 text-sm text-charcoal">
              Monday – Saturday
              <br />
              09:00 – 19:00
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <ShieldCheck className="h-5 w-5 text-taupe shrink-0 mt-1" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Accreditation
            </p>
            <p className="mt-1 text-sm text-charcoal">
              Board-Certified Dermatology
              <br />
              FDA-Cleared Technologies
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
