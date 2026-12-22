import { cache } from "react";
import { headers } from "next/headers";

import { auth } from "@/lib/auth";
import type { RequestOptions } from "@/lib/api/types";

/**
 * Request options for calling the Express API from a Server Component.
 *
 * The bearer token is minted from the session cookie on the server, once per
 * render. `anonymous` stops the client looking for a browser token, and
 * `no-store` keeps one user's data out of any shared cache.
 */
export const apiSessionOptions = cache(
  async (): Promise<Omit<RequestOptions, "method" | "body" | "query">> => {
    const { token } = await auth.api.getToken({ headers: await headers() });

    return {
      anonymous: true,
      cache: "no-store",
      headers: { Authorization: `Bearer ${token}` },
    };
  },
);
