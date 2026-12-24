export const REVIEWS_PATH = "/dashboard/user/reviews";

/** docs/08 §9.6. The server is the judge; this only decides what to offer. */
const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000;

export function isReviewEditable(createdAt: string, now: number = Date.now()): boolean {
  const posted = new Date(createdAt).getTime();
  return !Number.isNaN(posted) && now - posted <= EDIT_WINDOW_MS;
}
