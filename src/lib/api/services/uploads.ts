import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";

/** A 5 MB file on a slow connection outlasts the usual API timeout. */
const UPLOAD_TIMEOUT_MS = 60_000;

export const uploadsService = {
  /** `POST /uploads/document` (docs/08 §14). Returns the stored file's URL. */
  async document(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);

    const asset = await api.post<{ url?: string } | null>(
      endpoints.uploads.document,
      form,
      { timeoutMs: UPLOAD_TIMEOUT_MS },
    );

    if (!asset?.url) {
      throw new ApiError("The upload did not return a file.", { status: 502 });
    }

    return asset.url;
  },
};
