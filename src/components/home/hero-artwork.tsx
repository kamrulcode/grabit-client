/**
 * Stand-in drawing for the hero illustration: a shopping bag, a camera and a
 * parcel going round. Replace with the real artwork when there is a file.
 * Its colours are fixed, because the orange disc is the same in both themes.
 */
export function HeroArtwork() {
  return (
    <svg
      viewBox="0 0 320 320"
      role="img"
      aria-label="A shopping bag with a camera and a parcel, circled by arrows"
      className="size-full"
      fill="none"
      stroke="#14344c"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Arrows */}
      <path d="M48 142C55 104 82 76 122 66" strokeWidth="6" />
      <path d="M106 57l22 8-13 20" strokeWidth="6" />
      <path d="M279 188c-7 37-32 62-68 73" strokeWidth="6" />
      <path d="M229 271l-22-9 14-19" strokeWidth="6" />

      {/* Bag handles */}
      <path d="M135 140v-32c0-34 46-34 46 0v32M168 140v-34c0-32 44-32 44 0v34" />

      {/* Camera */}
      <path d="M118 112h62v36h-62z" fill="#14344c" />
      <path d="M128 102h22v10h-22z" fill="#14344c" />
      <circle cx="148" cy="130" r="15" fill="#faf8f4" />
      <circle cx="148" cy="130" r="7" fill="#ff914d" />

      {/* Rolled mat */}
      <path d="M188 148v-32c0-16 34-16 34 0v32" fill="#faf8f4" />
      <ellipse cx="205" cy="115" rx="17" ry="9" fill="#e4dccc" />

      {/* Bag */}
      <path d="M112 146h114l8 92H118z" fill="#faf8f4" />
      <path d="M226 146l22 18-4 66-10 8" fill="#e4dccc" />

      {/* Price tag */}
      <path d="M232 152l16 20" strokeWidth="3" />
      <path d="M248 166l20 22-4 26-22-8-2-28z" fill="#ffb47f" />
      <circle cx="250" cy="180" r="3" />

      {/* Parcel */}
      <path d="M58 210l46-18 56 12v38l-46 22-56-14z" fill="#ffb47f" />
      <path d="M58 210l56 13 46-19M114 223v41" />
      <path d="M80 201l55 13v22" stroke="#faf8f4" strokeWidth="9" />
    </svg>
  );
}
