import "server-only";
import { createHash } from "node:crypto";
import { findVariant, needsModel, questionText, type Review } from "@/data/variants";
import { askModel } from "./cloudru";
import { findRegion } from "@/lib/world";
import { db } from "./db";
import { grade, LONGEST, rulesVersion, type FreeTask } from "./grading";

/** Потолок трат на модель за день на весь сайт. */
const dailyRubles = Number(process.env.CLOUDRU_DAILY_RUBLES || 50);
/** В варианте таких заданий не больше шести: этого хватит на десять вариантов за день. */
const dailyRequests = 60;

export type Question = { task: FreeTask; answer: string };

/** Текст и задание берём из своего варианта: из браузера приходит только ответ. */
export function parseQuestion(body: unknown): Question | undefined {
  if (typeof body !== "object" || body === null) return;
  const { subject, variant: number, task: id, answer, region } = body as Record<string, unknown>;
  if (typeof subject !== "string" || typeof number !== "number" || typeof answer !== "string") return;
  const variant = findVariant(subject, number);
  const task = variant?.tasks.find((item) => item.id === id);
  if (!variant || !task || !("free" in task) || !task.free || !needsModel(task, answer)) return;
  const text = questionText(variant, task);
  // Регион пишет сам ученик, поэтому модель получает только название из нашего списка.
  const place = task.kind === "free" && task.free.kind === "monuments" && typeof region === "string" ? findRegion(region.slice(0, 100)) : undefined;
  return { task: { text, ...task.free, ...(place && { region: place }) }, answer: answer.trim().slice(0, LONGEST) };
}

/** Готовая оценка такого же ответа. Она бесплатная и ученика не требует. */
export function savedReview(question: Question): Review | undefined {
  const row = db().prepare("SELECT review FROM reviews WHERE answer_hash = ?").get(hashOf(question));
  return row && JSON.parse(row.review as string);
}

/** undefined — лимит на сегодня кончился. */
export async function review(student: string, question: Question): Promise<Review | undefined> {
  const day = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Moscow" });
  const { rubles } = db().prepare("SELECT COALESCE(SUM(rubles), 0) AS rubles FROM review_usage WHERE day = ?").get(day) as { rubles: number };
  const own = db().prepare("SELECT requests FROM review_usage WHERE day = ? AND student_id = ?").get(day, student);
  if (rubles >= dailyRubles || Number(own?.requests ?? 0) >= dailyRequests) return;

  // Запрос считаем заранее: неудачный тоже может стоить денег.
  const spend = db().prepare(
    `INSERT INTO review_usage (day, student_id, requests, rubles) VALUES (?, ?, ?, ?)
     ON CONFLICT (day, student_id) DO UPDATE SET requests = requests + excluded.requests, rubles = rubles + excluded.rubles`,
  );
  spend.run(day, student, 1, 0);
  const { rubles: price, mistakes, ...rest } = await grade(question.task, question.answer, askModel);
  spend.run(day, student, 0, price);

  const result: Review = { ...rest, mistakes: mistakes.map(({ written, correct }) => ({ written, correct })) };
  db()
    .prepare("INSERT INTO reviews (answer_hash, review, created_at) VALUES (?, ?, ?) ON CONFLICT (answer_hash) DO NOTHING")
    .run(hashOf(question), JSON.stringify(result), new Date().toISOString());
  return result;
}

function hashOf({ task, answer }: Question): string {
  return createHash("sha256").update(JSON.stringify([rulesVersion, task, answer])).digest("hex");
}
