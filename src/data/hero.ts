/**
 * The hero artwork, cut into transparent layers so each one can move on its
 * own. `left`, `top` and `width` are percentages of a 1570 × 860 stage;
 * `size` is the file's own pixel size.
 */
export interface HeroLayer {
  src: string;
  left: number;
  top: number;
  width: number;
  size: [number, number];
}

const layer = (
  name: string,
  left: number,
  top: number,
  width: number,
  size: [number, number],
): HeroLayer => ({ src: `/images/home/hero/${name}.webp`, left, top, width, size });

export const heroStage = {
  alt: "A buyer and a seller hand over a parcel in front of a Grab it shopping bag, surrounded by second-hand shoes, headphones, a phone and a camera",
  /** The bag, the two people, the orbit ring and the parcels. */
  scene: layer("scene", 1.656, 2.209, 70.637, [1109, 832]),
  scooter: layer("scooter", 73.694, 64.535, 25.414, [399, 285]),
  /** `tilt` is the direction a card leans when hovered, in degrees. */
  products: [
    { ...layer("shoe", 13.185, 3.023, 14.076, [221, 190]), tilt: -5 },
    { ...layer("headphones", 1.274, 37.907, 13.822, [217, 212]), tilt: 5 },
    { ...layer("phone", 70.064, 5.814, 12.675, [199, 204]), tilt: 5 },
    { ...layer("camera", 80, 33.14, 14.968, [235, 214]), tilt: -5 },
  ],
  tags: [
    layer("discount", 7.962, 24.651, 4.777, [75, 76]),
    layer("cart", 71.975, 44.186, 4.904, [77, 93]),
  ],
};
