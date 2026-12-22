import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";
import { poishaToTaka } from "@/lib/format";

/**
 * `GET /payments/receipt/:orderId` (docs/08 §8.6) returns "structured receipt
 * data" with no JSON given. These are the fields the receipt needs.
 */
export interface ApiReceipt {
  orderId?: string;
  transactionId?: string;
  /** Integer poisha. */
  amount?: number;
  method?: string;
  paidAt?: string;
  listingTitle?: string;
  buyerName?: string;
  sellerName?: string;
}

export interface Receipt {
  orderId: string;
  transactionId: string;
  /** Whole Taka. */
  amount: number;
  paidAt: string;
  method: string | null;
  listingTitle: string | null;
  buyerName: string | null;
  sellerName: string | null;
}

export function toReceipt(orderId: string, input: ApiReceipt | null): Receipt {
  // A receipt with a blank where the money or the reference goes is worse
  // than none, so an incomplete response is a failure.
  if (
    !input?.transactionId ||
    !input.paidAt ||
    typeof input.amount !== "number"
  ) {
    throw new ApiError("The receipt from the server was incomplete.", {
      status: 502,
    });
  }

  return {
    orderId,
    transactionId: input.transactionId,
    amount: poishaToTaka(input.amount),
    paidAt: input.paidAt,
    method: input.method || null,
    listingTitle: input.listingTitle || null,
    buyerName: input.buyerName || null,
    sellerName: input.sellerName || null,
  };
}

export const paymentsService = {
  async receipt(orderId: string): Promise<Receipt> {
    return toReceipt(
      orderId,
      await api.get<ApiReceipt>(endpoints.payments.receipt(orderId)),
    );
  },
};
