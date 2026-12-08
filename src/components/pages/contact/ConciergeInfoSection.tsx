import React from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { InstagramIcon, FacebookIcon } from "@/components/ui/SocialIcons";

export function ConciergeInfoSection() {
  return (
    <div className="lg:col-span-5">
      <SectionHeader
        eyebrow="PRIVATE CONCIERGE"
        title="Speak With Our Clinical Team"
        subtitle="Whether you are inquiring about a specific skin or hair protocol, post-procedure care, or private scheduling, our concierge responds within two business hours."
      />

      <div className="mt-10 space-y-6 border-t border-border-warm pt-8">
        <div className="flex items-start gap-4">
          <MapPin className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Thalawathugoda Clinic
            </p>
            <p className="mt-1 text-sm text-charcoal">
              No. 688, Pannipitiya Road, Thalawathugoda 10116, Sri Lanka
            </p>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <Phone className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Direct Line
            </p>
            <a
              href="tel:+94764490954"
              className="mt-1 inline-block text-sm text-charcoal hover:text-taupe-dark transition-colors"
            >
              +94 76 449 0954
            </a>
          </div>
        </div>
        <div className="flex items-start gap-4">
          <Mail className="h-5 w-5 text-taupe shrink-0 mt-0.5" strokeWidth={1.25} />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-taupe-dark">
              Concierge Email
            </p>
            <a
              href="mailto:dermellesl@gmail.com"
              className="mt-1 inline-block text-sm text-charcoal hover:text-taupe-dark transition-colors"
            >
              dermellesl@gmail.com
            </a>
          </div>
        </div>
        <div className="flex items-center gap-5 pt-2">
          <a
            href="https://www.instagram.com/dermellesl/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-charcoal hover:text-taupe-dark transition-colors"
          >
            <InstagramIcon className="h-4 w-4 text-taupe" />
            Instagram
          </a>
          <a
            href="https://www.facebook.com/dermellesl/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-charcoal hover:text-taupe-dark transition-colors"
          >
            <FacebookIcon className="h-4 w-4 text-taupe" />
            Facebook
          </a>
        </div>
      </div>
    </div>
  );
}
