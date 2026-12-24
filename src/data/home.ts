/** Fixed content for the home page. Images are placeholders — swap the files. */

export const flashSale = {
  /** ISO time the sale ends, e.g. "2027-01-31T23:59:59+06:00". Null shows zeros. */
  endsAt: "2027-01-05T23:59:59+06:00" as string | null,
  items: [
    { image: "/images/home/flash-tv.svg", name: "Laptop", search: "laptop" },
    {
      image: "/images/home/flash-laptop.svg",
      name: "Laptop",
      search: "laptop",
    },
    {
      image: "/images/home/flash-speaker.svg",
      name: "Soundbars & Speakers",
      search: "speaker",
    },
    {
      image: "/images/home/flash-watch.svg",
      name: "Smart Watch",
      search: "watch",
    },
  ],
};

export const marqueeBrands = [
  "Layers",
  "slack",
  "loom",
  "monzo",
  "Dropbox",
  "Quotient",
  "hourglass",
];

export interface TestimonialSlide {
  id: string;
  quote: string;
  name: string;
  detail: string;
  image: string | null;
}

const sampleQuote =
  "Sample text: a buyer's review appears here once their order has been delivered.";

/** Shown, and labelled as samples, only while there are no real reviews. */
export const sampleTestimonials: TestimonialSlide[] = [
  {
    id: "sample-1",
    quote:
      "Incredible platform that has streamlined our entire workflow. Highly recommend to any growing business with digital marketing agency.",
    name: "Amelo Lira",
    detail: "Clinical Director",
    image: null,
  },
  {
    id: "sample-2",
    quote: sampleQuote,
    name: "Sample buyer 2",
    detail: "Placeholder",
    image: null,
  },
  {
    id: "sample-3",
    quote: sampleQuote,
    name: "Sample buyer 3",
    detail: "Placeholder",
    image: null,
  },
  {
    id: "sample-4",
    quote: sampleQuote,
    name: "Sample buyer 4",
    detail: "Placeholder",
    image: null,
  },
  {
    id: "sample-5",
    quote: sampleQuote,
    name: "Sample buyer 5",
    detail: "Placeholder",
    image: null,
  },
];
