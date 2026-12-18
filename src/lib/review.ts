import { type Review, type Task, type Variant } from "@/data/variants";

/** Дольше ребёнок ждать не станет: покажем образец. */
const PATIENCE = 25_000;

/** undefined — проверить сейчас не получилось. Регион из задания 10.1 нужен, чтобы оценить рассказ о памятнике. */
export async function fetchReview({ subject, number, tasks }: Variant, task: Task, answers: Record<string, string>): Promise<Review | undefined> {
  const region = tasks.find((item) => item.kind === "region");
  try {
    const response = await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, variant: number, task: task.id, answer: answers[task.id], ...(region && { region: answers[region.id] }) }),
      signal: AbortSignal.timeout(PATIENCE),
    });
    return response.ok ? await response.json() : undefined;
  } catch {
    return undefined;
  }
}
