import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/lib/api/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

export type ApplicationStatus = "pending" | "approved" | "rejected";

/** `GET /seller-applications/me` (docs/08 §4.2); the document is never returned. */
export interface ApiSellerApplication {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: ApplicationStatus;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface SellerApplication {
  id: string;
  businessName: string;
  businessDescription: string;
  status: ApplicationStatus;
  createdAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
}

export interface SellerApplicationInput {
  businessName: string;
  businessDescription: string;
  /** URL returned by the document upload. */
  nidOrDocument: string;
  documentFileName: string;
}

export function toSellerApplication(
  input: ApiSellerApplication,
): SellerApplication {
  return {
    id: input._id,
    businessName: input.businessName,
    businessDescription: input.businessDescription,
    status: input.status,
    createdAt: input.createdAt,
    reviewedAt: input.reviewedAt ?? null,
    rejectionReason: input.rejectionReason ?? null,
  };
}

export const sellerApplicationsService = {
  /** The latest application, or `null` when the user has never applied. */
  async mine(options?: ReadOptions): Promise<SellerApplication | null> {
    const data = await api.get<ApiSellerApplication | null>(
      endpoints.sellerApplications.mine,
      options,
    );

    return data ? toSellerApplication(data) : null;
  },

  async submit(input: SellerApplicationInput): Promise<void> {
    await api.post(endpoints.sellerApplications.root, input);
  },
};
