"use client";

import React from "react";
import { FacialsAndPeelsSection } from "./FacialsAndPeelsSection";
import { HairAndSkinRejuvenationSection } from "./HairAndSkinRejuvenationSection";
import { HairReductionAndInjectablesSection } from "./HairReductionAndInjectablesSection";

export function TreatmentMenu() {
  return (
    <div id="treatments">
      <FacialsAndPeelsSection />
      <HairAndSkinRejuvenationSection />
      <HairReductionAndInjectablesSection />
    </div>
  );
}
