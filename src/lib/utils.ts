import { createCn } from "cn/config";

/**
 * Merges class names. The custom type sizes from `globals.css` are listed so
 * they aren't taken for colours: otherwise a later `text-ink` removes
 * `text-display-md`.
 */
export const cn = createCn({
  extend: {
    theme: {
      text: ["display-xl", "display-lg", "display-md", "body-lg", "overline"],
    },
  },
});
