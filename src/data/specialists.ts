export interface Specialist {
  id: string;
  name: string;
  role: string;
  credentials: string;
  specialty: string;
  bio: string;
  image: string;
}

export const specialists: Specialist[] = [
  {
    id: "dr-elena-rostova",
    name: "Dr. Elena Rostova, MD",
    role: "Medical Director & Lead Dermatologist",
    credentials: "FAAD · Board-Certified Dermatologist",
    specialty: "Cellular Rejuvenation & Diagnostic Dermatology",
    bio: "Trained in Zurich and New York, Dr. Rostova pioneers minimally invasive protocols combining exosome science with barrier-first dermatology.",
    image:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "dr-julian-vance",
    name: "Dr. Julian Vance, MD",
    role: "Director of Trichology & Hair Restoration",
    credentials: "FISHRS · Regenerative Hair Specialist",
    specialty: "Autologous PRP & Follicular Biorevitalization",
    bio: "With over 14 years in regenerative trichology, Dr. Vance designs evidence-based scalp protocols for early-to-moderate androgenetic thinning.",
    image:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "claire-beaumont",
    name: "Claire Beaumont, NP-C",
    role: "Senior Aesthetic Laser & Injectable Specialist",
    credentials: "MSN, APRN · Laser Safety Officer",
    specialty: "Picosecond Toning & Biostimulatory Sculpting",
    bio: "Renowned for her restrained, anatomical eye, Claire delivers subtle structural restoration and pigment calibration with minimal downtime.",
    image:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80",
  },
];
