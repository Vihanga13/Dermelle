import React from "react";
import { Microscope, Sparkles, ShieldCheck } from "lucide-react";

const sanctuaryFeatures = [
  {
    tag: "Diagnostic Precision",
    icon: Microscope,
    title: "3D Skin & Follicular Assessment",
    description:
      "Every consultation begins with thorough dermatological and scalp evaluation so your protocol is calibrated to your exact barrier and hair health.",
  },
  {
    tag: "Restorative Suites",
    icon: Sparkles,
    title: "Private Treatment Suites",
    description:
      "Quiet, light-diffused treatment rooms designed for HydraFacial, Carbon Laser, PRP, GFC, and injectable sessions in complete privacy.",
  },
  {
    tag: "Concierge Care",
    icon: ShieldCheck,
    title: "Discreet Scheduling & Aftercare",
    description:
      "Unhurried appointments with dedicated post-procedure guidance so your skin and hair recover comfortably and predictably.",
  },
];

export function SanctuaryFeaturesSection() {
  return (
    <section className="bg-deep-brown text-cream py-20 lg:py-28">
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <div className="max-w-2xl mb-12 lg:mb-14">
          <p className="mb-3 flex items-center gap-3 text-sm tracking-wide text-sand">
            <span className="h-px w-10 bg-taupe" />
            The Sanctuary Experience
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-light leading-[1.1] tracking-[-0.02em] text-beige">
            Designed for calm,{" "}
            <span className="italic text-sand">calibrated for clinical results.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8">
          {sanctuaryFeatures.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-espresso border border-taupe/25 rounded-2xl p-8 flex flex-col justify-between transition-colors duration-300 hover:border-taupe/55"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-taupe/30 bg-deep-brown text-sand">
                      <Icon className="h-5 w-5" strokeWidth={1.25} />
                    </span>
                    <span className="font-serif text-2xl italic text-taupe-light">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-normal text-beige">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-taupe-light leading-[1.7]">
                    {item.description}
                  </p>
                </div>
                <div className="mt-8 pt-4 border-t border-taupe/20">
                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-sand">
                    {item.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
