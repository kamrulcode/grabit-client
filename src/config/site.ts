import type { NavItem, NavSection } from "@/types";

export const siteConfig = {
  name: "Grabit",
  domain: "Grabit.com",
  tagline: "Grab it before it's gone.",
  description:
    "A community marketplace for pre-owned goods — verified sellers, moderated listings and secure payments.",
  url: "https://grabit.com",
} as const;

/** Primary navigation shown in the navbar and the mobile drawer. */
export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Explore listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: NavSection[] = [
  {
    title: "Marketplace",
    items: [
      { label: "Explore listings", href: "/listings" },
      { label: "Categories", href: "/categories" },
      { label: "Featured items", href: "/listings?featured=true" },
      { label: "How it works", href: "/#how-it-works" },
    ],
  },
  {
    title: "Support",
    items: [
      { label: "About us", href: "/about" },
      { label: "Contact us", href: "/contact" },
      { label: "Buyer protection", href: "/#trust" },
      { label: "Terms & privacy", href: "/terms" },
    ],
  },
  {
    title: "Selling",
    items: [
      { label: "Start selling", href: "/become-seller" },
      { label: "Seller guidelines", href: "/become-seller" },
      { label: "Listing approval", href: "/#how-it-works" },
      { label: "Seller dashboard", href: "/dashboard/seller" },
    ],
  },
];

/**
 * Placeholder contact details — no mailbox or office exists yet. The
 * `.example` domain guarantees nothing is sent to a real stranger.
 */
export const contactDetails = {
  email: "support@grabit.example",
  location: "Dhaka, Bangladesh",
} as const;

export const socialLinks = [
  { label: "X", href: "#" },
  { label: "Facebook", href: "#" },
  { label: "Instagram", href: "#" },
  { label: "LinkedIn", href: "#" },
] as const;
