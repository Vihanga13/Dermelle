export interface ClinicalPillar {
  id: string;
  title: string;
  description: string;
  icon: "microscope" | "sparkles" | "shield";
}

export const clinicalPillars: ClinicalPillar[] = [
  {
    id: "diagnostic-precision",
    title: "Diagnostic Precision",
    description:
      "Every journey begins with 3D multispectral dermal imaging and digital trichoscopy to map cellular health beneath the surface.",
    icon: "microscope",
  },
  {
    id: "regenerative-science",
    title: "Regenerative Science",
    description:
      "We prioritize autologous growth factors, purified exosomes, and FDA-cleared energy devices that awaken your body's own repair.",
    icon: "sparkles",
  },
  {
    id: "tailored-aftercare",
    title: "Tailored Aftercare",
    description:
      "Clinical results are sustained at home with bespoke lipid-barrier and follicular formulations calibrated to your recovery phase.",
    icon: "shield",
  },
];
