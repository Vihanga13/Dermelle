"use client";

import React from "react";
import { ClinicalPhilosophySection } from "./ClinicalPhilosophySection";
import { SpecialistsSection } from "./SpecialistsSection";

export function PhilosophyAndSpecialists() {
  return (
    <section id="approach" className="bg-beige py-20 lg:py-28">
      <div className="mx-auto max-w-[1520px] px-6 lg:px-10">
        <ClinicalPhilosophySection />
        <SpecialistsSection />
      </div>
    </section>
  );
}
