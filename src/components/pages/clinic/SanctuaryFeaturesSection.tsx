import React from "react";

const sanctuaryFeatures = [
  {
    title: "3D Multispectral Diagnostic Suite",
    description:
      "Every consultation begins with sub-dermal UV, vascular, and follicular imaging to map cellular health with objective precision.",
  },
  {
    title: "Private Acoustic Treatment Suites",
    description:
      "Sound-insulated suites designed with warm travertine, diffused daylight, and medical-grade HEPA air filtration.",
  },
  {
    title: "Discreet Concierge Arrival",
    description:
      "Private elevator access and staggered scheduling ensure complete confidentiality from arrival through post-care.",
  },
];

export function SanctuaryFeaturesSection() {
  return (
    <section className="bg-beige py-20 lg:py-24 border-t border-b border-border-warm">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {sanctuaryFeatures.map((item, idx) => (
            <div
              key={item.title}
              className="bg-cream border border-border-warm rounded-3xl p-8"
            >
              <span className="font-serif text-2xl text-taupe-dark">
                0{idx + 1}
              </span>
              <h2 className="mt-3 font-serif text-2xl text-charcoal">
                {item.title}
              </h2>
              <p className="mt-3 text-sm text-muted-ink leading-[1.65]">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
