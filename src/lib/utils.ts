import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * 🕊️ Merges Tailwind class names with clarity and order.
 * Accepts strings, arrays, objects, or conditional expressions.
 * No ambiguity—only sanctified inputs.
 */
export function cn(...inputs: Array<string | number | boolean | null | undefined | Record<string, boolean>>): string {
  return twMerge(clsx(...inputs));
}
