const unsplash = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

/** Small collage used in the hero composition. */
export const heroShowcase = [
  {
    id: "hero-mobiles",
    label: "Mobiles",
    image: unsplash("photo-1511707171634-5f897ff02aa9", 600),
    alt: "Smartphone held in one hand",
  },
  {
    id: "hero-home",
    label: "Home & Living",
    image: unsplash("photo-1560448204-e02f11c3d0e2", 600),
    alt: "Furnished living room with a sofa and lamp",
  },
  {
    id: "hero-vehicles",
    label: "Vehicles",
    image: unsplash("photo-1552519507-da3b142c6e3d", 600),
    alt: "Parked car photographed from the front",
  },
  {
    id: "hero-fashion",
    label: "Fashion",
    image: unsplash("photo-1549298916-b41d501d3772", 600),
    alt: "Pair of trainers on a plain background",
  },
] as const;
