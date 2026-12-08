export type ProductCategory =
  | "Cellular Serums"
  | "Barrier & Hydration"
  | "Scalp & Hair Density";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  activeCallout: string;
  volume: string;
  price: number;
  description: string;
  image: string;
}

export const PRODUCT_CATEGORIES: Array<"All Formulations" | ProductCategory> = [
  "All Formulations",
  "Cellular Serums",
  "Barrier & Hydration",
  "Scalp & Hair Density",
];

export const products: Product[] = [
  {
    id: "peptide-cellular-serum",
    name: "No. 01 Cellular Peptide Concentrate",
    category: "Cellular Serums",
    activeCallout: "12% Biomimetic Peptide Complex",
    volume: "30 ML",
    price: 165,
    description:
      "A silky, fast-absorbing clinical serum formulated to support dermal firmness and smooth fine expression lines.",
    image:
      "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "retinaldehyde-night-elixir",
    name: "No. 02 Encapsulated Retinal Elixir",
    category: "Cellular Serums",
    activeCallout: "0.1% Encapsulated Retinaldehyde",
    volume: "30 ML",
    price: 148,
    description:
      "Controlled-release vitamin A paired with squalane and bisabolol to refine texture without barrier irritation.",
    image:
      "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "ceramide-barrier-cream",
    name: "No. 03 Lipid Barrier Recovery Balm",
    category: "Barrier & Hydration",
    activeCallout: "Triple Ceramide + Ectoin 2%",
    volume: "50 ML",
    price: 120,
    description:
      "Post-procedure recovery emulsion that replenishes intercellular lipids and locks in 72-hour hydration.",
    image:
      "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "hyaluronic-essence-mist",
    name: "No. 04 Multi-Molecular Hydra Essence",
    category: "Barrier & Hydration",
    activeCallout: "4D Hyaluronic + Panthenol B5",
    volume: "100 ML",
    price: 95,
    description:
      "Weightless micro-essence that floods the stratum corneum with multi-weight humectants for supple radiance.",
    image:
      "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "follicular-density-drops",
    name: "No. 05 Follicular Density Tonic",
    category: "Scalp & Hair Density",
    activeCallout: "2% Bio-Placenta & Copper Tripeptide",
    volume: "60 ML",
    price: 155,
    description:
      "Non-greasy leave-in scalp serum engineered to prolong the anagen growth phase and fortify hair anchoring.",
    image:
      "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "amino-scalp-cleanser",
    name: "No. 06 Microbiome Scalp Cleanser",
    category: "Scalp & Hair Density",
    activeCallout: "Niacinamide + Piroctone Olamine",
    volume: "250 ML",
    price: 78,
    description:
      "Sulfate-free clarifying wash that balances scalp sebum, removes follicular buildup, and boosts root volume.",
    image:
      "https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=900&q=80",
  },
];
