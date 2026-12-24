import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/lib/api/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** Wire shape of `GET /users/me` (server `toProfileResponse`). */
export interface ApiProfile {
  _id: string;
  name?: string;
  email?: string;
  profileImage?: string;
  phone?: string;
  address?: string;
  businessName?: string;
  businessDescription?: string;
  wishlistCount?: number;
  createdAt?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  image: string | null;
  phone: string;
  address: string;
  businessName: string;
  businessDescription: string;
  /** Null when the API did not send it, so the UI never shows a false zero. */
  wishlistCount: number | null;
  createdAt: string | null;
}

export function toUserProfile(input: ApiProfile): UserProfile {
  return {
    name: input.name ?? "",
    email: input.email ?? "",
    image: input.profileImage || null,
    phone: input.phone ?? "",
    address: input.address ?? "",
    businessName: input.businessName ?? "",
    businessDescription: input.businessDescription ?? "",
    wishlistCount:
      typeof input.wishlistCount === "number" ? input.wishlistCount : null,
    createdAt: input.createdAt ?? null,
  };
}

/** What `PATCH /users/me` accepts (docs/08 §3.2). Send only what changed. */
export interface ProfileUpdate {
  name?: string;
  phone?: string;
  address?: string;
  profileImage?: string;
  businessName?: string;
  businessDescription?: string;
}

export const usersService = {
  async me(options?: ReadOptions): Promise<UserProfile> {
    return toUserProfile(await api.get<ApiProfile>(endpoints.users.me, options));
  },

  async update(input: ProfileUpdate): Promise<UserProfile> {
    return toUserProfile(await api.patch<ApiProfile>(endpoints.users.me, input));
  },
};
