import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isApiError } from "@/lib/api/errors";
import { poishaToTaka } from "@/lib/format";
import { isSafePathSegment } from "@/lib/path";
import type { ListingCondition } from "@/types";

/**
 * `POST /ai/chat` (docs/08 §13.1). The listings are the server's own database
 * documents; nothing here is read out of the model's text.
 */

export interface AssistantTurn {
  role: "user" | "assistant";
  content: string;
}

export interface ApiAssistantAnswer {
  reply?: string;
  suggestedListings?: {
    _id: string;
    title: string;
    /** Integer poisha. */
    price: number;
    condition?: string;
    location?: string;
    images?: string[];
    category?: { name?: string } | null;
    sellerRating?: number;
  }[];
  suggestedCategories?: { _id: string; name: string; slug: string }[];
}

export interface AssistantListing {
  id: string;
  title: string;
  /** Whole Taka. */
  price: number;
  condition: ListingCondition | null;
  location: string;
  image: string | null;
  category: string | null;
  sellerRating: number;
}

export interface AssistantAnswer {
  reply: string;
  listings: AssistantListing[];
  categories: { id: string; name: string; slug: string }[];
}

const CONDITIONS: ListingCondition[] = ["new", "like-new", "used", "refurbished"];

/** The model can be slow: the server allows two 10s attempts. */
const CHAT_TIMEOUT_MS = 30_000;

export function toAssistantAnswer(input: ApiAssistantAnswer): AssistantAnswer {
  return {
    reply: input.reply?.trim() ?? "",
    listings: (input.suggestedListings ?? [])
      .filter((item) => isSafePathSegment(item._id))
      .map((item) => ({
        id: item._id,
        title: item.title,
        price: poishaToTaka(item.price),
        condition: CONDITIONS.find((value) => value === item.condition) ?? null,
        location: item.location ?? "",
        image: item.images?.[0] ?? null,
        category: item.category?.name ?? null,
        sellerRating: item.sellerRating ?? 0,
      })),
    categories: (input.suggestedCategories ?? [])
      .filter((item) => isSafePathSegment(item.slug))
      .map((item) => ({ id: item._id, name: item.name, slug: item.slug })),
  };
}

/** The statuses the API answers with when the model call fails (docs/12 §7). */
const MODEL_FAILURE_STATUSES = [429, 502, 503, 504];

/**
 * A failure of the model rather than of the request. It carries `data`, which
 * tells a model quota (429) apart from the shopper's own rate limit.
 */
export function isModelFailure(error: unknown) {
  return (
    isApiError(error) &&
    MODEL_FAILURE_STATUSES.includes(error.status) &&
    Boolean(error.data) &&
    typeof error.data === "object"
  );
}

/**
 * When the model is down the API still sends the listings it found
 * (docs/12 §7). `null` when there is nothing worth showing.
 */
export function assistantFallback(error: unknown): AssistantAnswer | null {
  if (!isApiError(error) || !isModelFailure(error)) return null;

  const answer = toAssistantAnswer(error.data as ApiAssistantAnswer);
  return answer.listings.length > 0 ? answer : null;
}

export const assistantService = {
  async chat(message: string, history: AssistantTurn[]) {
    return toAssistantAnswer(
      await api.post<ApiAssistantAnswer>(
        endpoints.ai.chat,
        { message, history },
        { timeoutMs: CHAT_TIMEOUT_MS },
      ),
    );
  },
};
