import { cache } from "react";

import { usersService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

/** `GET /users/me`, shared by the profile card and the wishlist figure. */
export const loadProfile = cache(() =>
  loadSection(async () => usersService.me(await apiSessionOptions())),
);
