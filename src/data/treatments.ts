export type TreatmentCategory =
  | "Facials & Peels"
  | "Hair & Skin Rejuvenation"
  | "Hair Reduction & Injectables";

export interface Treatment {
  id: string;
  title: string;
  category: TreatmentCategory;
  duration: string;
  priceLabel: string;
  summary: string;
  modality: string;
  targetResults: string;
}

export const TREATMENT_CATEGORIES: Array<"All Protocols" | TreatmentCategory> = [
  "All Protocols",
  "Facials & Peels",
  "Hair & Skin Rejuvenation",
  "Hair Reduction & Injectables",
];

export const COMMON_CONCERNS = [
  "Dull Skin & Uneven Tone",
  "Postpartum Hair Loss",
  "General Skin & Aesthetic Care",
];

export const treatments: Treatment[] = [
  {
    id: "hydrafacial",
    title: "HydraFacial",
    category: "Facials & Peels",
    duration: "60 MIN",
    priceLabel: "Rs. 10,000",
    summary:
      "Multi-step hydro-dermabrasion, gentle vortex extraction, and deeply hydrating antioxidant serum infusion for dull skin and general aesthetic care.",
    modality: "Vortex Hydro-Dermabrasion + Peptide Infusion",
    targetResults: "Immediate radiance, cleared pores, and restored hydration.",
  },
  {
    id: "carbon-laser",
    title: "Carbon Laser (Face & Lip)",
    category: "Facials & Peels",
    duration: "45 MIN",
    priceLabel: "Face Rs. 10,000 · Lip Rs. 4,000",
    summary:
      "Medical-grade activated carbon lotion paired with Q-switched laser pulses to resurface dull skin, refine pores, and brighten lip pigmentation.",
    modality: "Q-Switched Carbon Laser Toning",
    targetResults: "Brighter complexion, smoother texture, and even lip tone.",
  },
  {
    id: "brightening-peel",
    title: "Brightening Peel",
    category: "Facials & Peels",
    duration: "40 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Controlled dermatological chemical resurfacing tailored to lift dullness, sun-induced pigmentation, and uneven skin tone.",
    modality: "Medical-Grade Brightening Peel",
    targetResults: "Luminous skin clarity, refined tone, and renewed surface glow.",
  },
  {
    id: "prp-hair-therapy",
    title: "PRP / Hair PRP Therapy",
    category: "Hair & Skin Rejuvenation",
    duration: "60 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Autologous platelet-rich plasma micro-dosed into the scalp or skin to address postpartum hair loss, thinning, and cellular renewal.",
    modality: "Autologous Platelet-Rich Plasma",
    targetResults: "Reduced postpartum shedding, stronger follicles, and healthier density.",
  },
  {
    id: "gfc-therapy",
    title: "GFC (Growth Factor Concentrate)",
    category: "Hair & Skin Rejuvenation",
    duration: "60 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Concentrated autologous growth factors engineered to reactivate dormant follicles and support recovery from postpartum hair loss.",
    modality: "Autologous Growth Factor Concentrate",
    targetResults: "Accelerated hair regrowth, thicker caliber, and improved scalp vitality.",
  },
  {
    id: "microneedling-pdrn",
    title: "Microneedling & PDRN",
    category: "Hair & Skin Rejuvenation",
    duration: "50 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Precision collagen-induction microneedling paired with polynucleotide PDRN to repair dull skin, fine texture, and dermal elasticity.",
    modality: "Fractional Microneedling + PDRN",
    targetResults: "Firmer dermal architecture, refined pores, and lasting luminosity.",
  },
  {
    id: "mda-body-polishing",
    title: "MDA Body Polishing",
    category: "Hair & Skin Rejuvenation",
    duration: "60 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Microdermabrasion body polishing to gently exfoliate buildup, smooth rough texture, and brighten dull skin across targeted body zones.",
    modality: "Crystal / Diamond Microdermabrasion",
    targetResults: "Velvety skin texture, even tone, and refreshed body radiance.",
  },
  {
    id: "laser-hair-reduction",
    title: "Laser Hair Reduction",
    category: "Hair Reduction & Injectables",
    duration: "30 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Targeted medical laser hair reduction sessions—including underarms, face, and body—calibrated for safe, long-term smoothness.",
    modality: "Medical Diode Laser",
    targetResults: "Progressive hair reduction, fewer ingrowns, and smoother skin.",
  },
  {
    id: "botox",
    title: "Botox",
    category: "Hair Reduction & Injectables",
    duration: "30 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Precision neuromodulator placement to soften dynamic expression lines while preserving natural, balanced facial movement.",
    modality: "Precision Neuromodulator",
    targetResults: "Refreshed, rested appearance with natural expression.",
  },
  {
    id: "lipolytic-injections",
    title: "Lipolytic Injections",
    category: "Hair Reduction & Injectables",
    duration: "30 MIN",
    priceLabel: "Upon Consultation",
    summary:
      "Targeted fat-dissolving micro-injections designed to refine localized contours such as submental fullness without surgery.",
    modality: "Targeted Lipolytic Mesotherapy",
    targetResults: "Gradual contour refinement and sculpted facial definition.",
  },
];
