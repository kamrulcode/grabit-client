import {
  isModelFailure,
  type AssistantAnswer,
  type AssistantTurn,
} from "@/lib/api/services/assistant";
import { isApiError } from "@/lib/api/errors";

/** The API's limits on a message and on history (docs/08 §13.1). */
export const MESSAGE_MAX = 500;
const HISTORY_MAX = 10;

export interface Exchange {
  id: number;
  question: string;
  status: "pending" | "done" | "error";
  /** Also set on an error that still came with matching listings. */
  answer: AssistantAnswer | null;
  failure: { message: string; canRetry: boolean } | null;
}

/**
 * The turns sent back as context: answered exchanges only, newest last.
 * Replies can be longer than the API accepts in history, so each is cut.
 */
export function toHistory(thread: Exchange[]): AssistantTurn[] {
  return thread
    .flatMap((exchange): AssistantTurn[] => {
      const reply = exchange.answer?.reply.slice(0, MESSAGE_MAX).trim();
      if (exchange.status !== "done" || !reply) return [];
      return [
        { role: "user", content: exchange.question },
        { role: "assistant", content: reply },
      ];
    })
    .slice(-HISTORY_MAX);
}

/**
 * What to say for a failed request. A model failure comes with a sentence
 * written for shoppers; no other server detail reaches them.
 */
export function describeFailure(error: unknown): NonNullable<Exchange["failure"]> {
  const unavailable = "The assistant is unavailable right now.";
  if (!isApiError(error)) return { message: unavailable, canRetry: true };

  if (error.isTimeout) {
    return { message: "The assistant is taking too long. Try again?", canRetry: true };
  }
  if (error.isNetworkError) {
    return { message: "Check your connection.", canRetry: true };
  }
  if (isModelFailure(error)) {
    return { message: error.message, canRetry: true };
  }
  if (error.isRateLimited) {
    return {
      message: "You've asked a lot of questions. Try again in a few minutes.",
      canRetry: false,
    };
  }
  if (error.isValidationError) {
    return {
      message: error.fieldErrors.message ?? "That message couldn't be sent.",
      canRetry: false,
    };
  }
  return { message: unavailable, canRetry: true };
}
