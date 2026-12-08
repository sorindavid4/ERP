import type { ApiError } from "./types/apiError.types";

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== "object" || !("data" in error)) return fallback;
  const data = (error as ApiError).data;
  if (!data || typeof data !== "object") return fallback;
  for (const message of [data.message, data.detail, data.title]) {
    if (typeof message === "string" && message) return message;
  }
  const messages = data.errors ? Object.values(data.errors).flat().filter(value => typeof value === "string") : [];
  return messages.length ? messages.join("\n") : fallback;
}
