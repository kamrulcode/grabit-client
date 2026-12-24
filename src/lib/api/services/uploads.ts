import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError, isApiError, toUserMessage } from "@/lib/api/errors";

/** A large file on a slow connection outlasts the usual API timeout. */
const UPLOAD_TIMEOUT_MS = 60_000;

export interface UploadedImage {
  url: string;
  publicId: string;
}

/** The server's reason for refusing the file, when it gave one. */
export function uploadErrorMessage(error: unknown): string {
  return (isApiError(error) && error.fieldErrors.file) || toUserMessage(error);
}

export const uploadsService = {
  /** `POST /uploads/avatar` (docs/08 §14). Returns the image's URL. */
  async avatar(file: File): Promise<string> {
    const form = new FormData();
    form.append("file", file);

    const asset = await api.post<UploadedImage | null>(
      endpoints.uploads.avatar,
      form,
      { timeoutMs: UPLOAD_TIMEOUT_MS },
    );

    if (!asset?.url) {
      throw new ApiError("The upload did not return an image.", { status: 502 });
    }

    return asset.url;
  },

  /** One photo per request, so a failure loses only that one. */
  async listingImage(file: File): Promise<UploadedImage> {
    const form = new FormData();
    form.append("images", file);

    const assets = await api.post<UploadedImage[] | null>(
      endpoints.uploads.listingImages,
      form,
      { timeoutMs: UPLOAD_TIMEOUT_MS },
    );
    const asset = assets?.[0];

    if (!asset?.url) {
      throw new ApiError("The upload did not return an image.", { status: 502 });
    }

    return { url: asset.url, publicId: asset.publicId };
  },

  async remove(publicId: string): Promise<void> {
    await api.delete(endpoints.uploads.remove(publicId));
  },

  /** `POST /uploads/document` (docs/08 §14). Returns the stored file's URL. */
  async document(
    file: File,
    onProgress?: (fraction: number) => void,
  ): Promise<string> {
    const form = new FormData();
    form.append("file", file);

    const asset = await api.post<{ url?: string } | null>(
      endpoints.uploads.document,
      form,
      { timeoutMs: UPLOAD_TIMEOUT_MS, onUploadProgress: onProgress },
    );

    if (!asset?.url) {
      throw new ApiError("The upload did not return a file.", { status: 502 });
    }

    return asset.url;
  },
};
