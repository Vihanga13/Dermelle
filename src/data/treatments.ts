export type TreatmentCategory =
  | "Advanced Skin"
  | "Hair Restoration"
  | "Laser & Injectables";

export interface Treatment {
  id: string;
  title: string;
  category: TreatmentCategory;
  duration: string;
  price: number;
  summary: string;
  modality: string;
  targetResults: string;
}

export const TREATMENT_CATEGORIES: Array<"All Protocols" | TreatmentCategory> = [
  "All Protocols",
  "Advanced Skin",
  "Hair Restoration",
  "Laser & Injectables",
];

export const treatments: Treatment[] = [
  {
    id: "cellular-exosome-facial",
    title: "Cellular Exosome Renewal Protocol",
    category: "Advanced Skin",
    duration: "60 MIN",
    price: 420,
    summary:
      "Microneedling-assisted delivery of purified mesenchymal exosomes and biomimetic peptides to accelerate dermal remodeling.",
    modality: "Fractional Micro-Channeling + Exosome Complex",
    targetResults: "Refined pore architecture, luminous tone, and collagen synthesis.",
  },
  {
    id: "barrier-infusion-therapy",
    title: "Lipid Barrier & Cryo-Oxygen Infusion",
    category: "Advanced Skin",
    duration: "50 MIN",
    price: 290,
    summary:
      "Hyperbaric oxygen delivery paired with ceramide-dominant serums to calm neurogenic inflammation and restore epidermal resilience.",
    modality: "Hyperbaric O2 + Cryo-Peptide Therapy",
    targetResults: "Immediate hydration, reduced erythema, and fortified barrier function.",
  },
  {
    id: "prp-follicular-matrix",
    title: "Autologous PRP Follicular Matrix",
    category: "Hair Restoration",
    duration: "60 MIN",
    price: 680,
    summary:
      "High-concentration platelet-rich plasma enriched with copper tripeptides, micro-dosed into thinning scalp zones under local comfort.",
    modality: "Dual-Spin PRP + Copper Tripeptide Matrix",
    targetResults: "Reactivated dormant follicles, reduced shedding, and thicker shaft caliber.",
  },
  {
    id: "exosome-scalp-biorevitalization",
    title: "Exosome Scalp Biorevitalization",
    category: "Hair Restoration",
    duration: "45 MIN",
    price: 750,
    summary:
      "Targeted follicular signaling therapy using growth-factor exosomes and low-level red light photobiomodulation.",
    modality: "Follicular Exosomes + 633nm LED",
    targetResults: "Accelerated anagen phase transition and measurable scalp density.",
  },
  {
    id: "follicular-mesotherapy",
    title: "Peptide & Micronutrient Mesotherapy",
    category: "Hair Restoration",
    duration: "45 MIN",
    price: 490,
    summary:
      "Micro-infusion of biomimetic copper peptides, biotin, and amino acids directly into the perifollicular dermis.",
    modality: "Targeted Dermal Micro-Infusion",
    targetResults: "Strengthened hair anchoring, reduced breakage, and balanced scalp.",
  },
  {
    id: "low-level-laser-trichology",
    title: "Photobiomodulation & Scalp Detox",
    category: "Hair Restoration",
    duration: "40 MIN",
    price: 340,
    summary:
      "Ultrasonic follicular cleansing followed by medical-grade 633nm/830nm red light therapy to boost microcirculation.",
    modality: "Ultrasonic Hydro-Detox + Dual-Wave LED",
    targetResults: "Cleared follicular ostia, calmer scalp, and enhanced oxygenation.",
  },
  {
    id: "picosecond-toning",
    title: "Picosecond Pigment & Tone Calibration",
    category: "Laser & Injectables",
    duration: "45 MIN",
    price: 540,
    summary:
      "Ultra-short picosecond pulses shatter dermal melanin and solar lentigines without thermal injury to surrounding tissue.",
    modality: "755nm / 1064nm Picosecond Laser",
    targetResults: "Evened complexion, cleared sun damage, and zero social downtime.",
  },
  {
    id: "biostimulatory-sculpting",
    title: "Biostimulatory Collagen Architecture",
    category: "Laser & Injectables",
    duration: "45 MIN",
    price: 890,
    summary:
      "Precision subdermal placement of poly-L-lactic acid or polynucleotide biostimulators for gradual, natural structural lift.",
    modality: "Polynucleotide / PLLA Biostimulation",
    targetResults: "Restored mid-face support, improved elasticity, and natural contours.",
  },
];
