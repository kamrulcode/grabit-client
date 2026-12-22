/**
 * Which primary nav item counts as "current" for a given path.
 *
 * Shared by the desktop nav and the mobile drawer so the two cannot disagree.
 *
 * Three rules:
 *  - An in-page anchor like `/#how-it-works` is never marked active. It is a
 *    jump within a page, not a destination, and treating it as active lit up
 *    both "Home" and "How it works" at the same time.
 *  - `/` matches only itself, otherwise it would match every route.
 *  - Everything else matches itself and its descendants, so `/listings/abc`
 *    still highlights "Explore listings".
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
