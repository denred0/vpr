import { type Review, type Task, type Variant } from "@/data/variants";

/** Дольше ребёнок ждать не станет: покажем образец. */
const PATIENCE = 25_000;

/** undefined — проверить сейчас не получилось. */
export async function fetchReview({ subject, number }: Variant, task: Task, answer: string): Promise<Review | undefined> {
  try {
    const response = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, variant: number, task: task.id, answer }),
      signal: AbortSignal.timeout(PATIENCE),
    });
    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}
