import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";

export const paymentsService = {
  /** Opens a gateway session for an unpaid order (docs/08 §8.1). */
  async init(orderId: string): Promise<string> {
    const { gatewayUrl } = await api.post<{ gatewayUrl: string }>(
      endpoints.payments.init,
      { orderId },
      { timeoutMs: 30_000 },
    );
    if (!gatewayUrl?.startsWith("https://")) {
      throw new ApiError("Could not reach the payment gateway.", { status: 502 });
    }
    return gatewayUrl;
  },

  /** The PDF invoice of a paid order; the API allows its buyer and admins. */
  async receiptPdf(orderId: string): Promise<Blob> {
    const file = await api.get<Blob>(endpoints.payments.receiptPdf(orderId), {
      as: "blob",
      headers: { Accept: "application/pdf" },
    });

    // Never hand over an error page or an empty file as a receipt.
    if (!file.type.startsWith("application/pdf") || file.size === 0) {
      throw new ApiError("The server didn't return a receipt.", { status: 502 });
    }
    return file;
  },
};
