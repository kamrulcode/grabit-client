import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";

export const paymentsService = {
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
