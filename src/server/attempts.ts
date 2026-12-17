import "server-only";
import { findVariant, maxPoints, needsModel, type Criterion, type Fix, type Review, type Task } from "@/data/variants";
import type { Attempt, TaskResult } from "@/lib/progress";
import { db } from "./db";

export function listAttempts(student: string): Attempt[] {
  return db()
    .prepare("SELECT subject, variant, mode, finished_at AS finishedAt, seconds, results FROM attempts WHERE student_id = ? ORDER BY finished_at")
    .all(student)
    .map((row) => ({ ...row, results: JSON.parse(row.results as string) }) as Attempt);
}

/** Повторная отправка той же попытки ничего не меняет. */
export function addAttempt(student: string, { subject, variant, mode, finishedAt, seconds, results }: Attempt) {
  db()
    .prepare(
      `INSERT INTO attempts (student_id, subject, variant, mode, finished_at, seconds, results)
       VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT (student_id, finished_at) DO NOTHING`,
    )
    .run(student, subject, variant, mode, finishedAt, seconds, JSON.stringify(results));
}

// Гостем можно назваться сколько угодно раз, поэтому объём ограничен: базу не забить мусором.
const GUEST_LIMIT = 100;
const DAILY_GUEST_LIMIT = 1000;

/** false — предел исчерпан, результат не сохранён. */
export function addGuestAttempt(guest: string, attempt: Attempt): boolean {
  const { own } = db().prepare("SELECT COUNT(*) AS own FROM attempts WHERE student_id = ?").get(guest) as { own: number };
  const { recent } = db()
    .prepare("SELECT COUNT(*) AS recent FROM attempts JOIN students ON students.id = student_id WHERE login_key IS NULL AND created_at > ?")
    .get(new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()) as { recent: number };
  if (own >= GUEST_LIMIT || recent >= DAILY_GUEST_LIMIT) return false;
  addAttempt(guest, attempt);
  return true;
}

/** Больше ни в одно поле не помещается. */
const LONGEST_TEXT = 1200;
const WEEK = 7 * 24 * 60 * 60;

/** Проверяет присланное и собирает попытку заново, темы берёт из самого варианта. */
export function parseAttempt(body: unknown): Attempt | undefined {
  if (typeof body !== "object" || body === null) return;
  const { subject, variant: number, mode, finishedAt, seconds, results } = body as Record<string, unknown>;
  const variant = typeof subject === "string" && typeof number === "number" ? findVariant(subject, number) : undefined;
  const finished = new Date(typeof finishedAt === "string" ? finishedAt : NaN);
  if (!variant || (mode !== "practice" && mode !== "exam")) return;
  if (Number.isNaN(finished.getTime()) || typeof seconds !== "number" || !Number.isInteger(seconds) || seconds < 0) return;
  if (!Array.isArray(results) || results.length !== variant.tasks.length) return;
  return {
    subject: variant.subject,
    variant: variant.number,
    mode,
    finishedAt: finished.toISOString(),
    seconds: Math.min(seconds, WEEK),
    results: variant.tasks.map((task, index) => parseResult(task, results[index])),
  };
}

function parseResult(task: Task, result: Partial<Record<keyof TaskResult, unknown>> | null): TaskResult {
  const correct = result?.correct === true;
  const review = typeof result?.answer === "string" && needsModel(task, result.answer) ? parseReview(result.review, task) : undefined;
  return {
    topic: task.topic,
    correct,
    ...(typeof result?.answered === "boolean" && { answered: result.answered }),
    ...(isCount(result?.points) && { points: Math.min(result.points, maxPoints(task)) }),
    ...(isCount(result?.seconds) && { seconds: Math.min(result.seconds, WEEK) }),
    ...(typeof result?.answer === "string" && { answer: result.answer.slice(0, LONGEST_TEXT) }),
    ...(typeof result?.solution === "string" && task.needsSolution && { solution: result.solution.slice(0, LONGEST_TEXT) }),
    ...(review && { review }),
    ...(result?.unchecked === true && { unchecked: true }),
  };
}

function parseReview(value: unknown, task: Task): Review | undefined {
  if (typeof value !== "object" || value === null) return;
  const { points, comment, criteria, flaws, mistakes } = value as Partial<Record<keyof Review, unknown>>;
  if (!isCount(points) || typeof comment !== "string" || !Array.isArray(mistakes)) return;
  return {
    points: Math.min(points, maxPoints(task)),
    comment: comment.slice(0, LONGEST_TEXT),
    ...(Array.isArray(criteria) && { criteria: criteria.slice(0, 3).flatMap(parseCriterion) }),
    ...(Array.isArray(flaws) && { flaws: parseFixes(flaws) }),
    mistakes: parseFixes(mistakes),
  };
}

function parseFixes(list: (Partial<Record<keyof Fix, unknown>> | null)[]): Fix[] {
  return list.slice(0, 20).flatMap((item) =>
    typeof item?.written === "string" && typeof item.correct === "string" ? [{ written: item.written.slice(0, 200), correct: item.correct.slice(0, 200) }] : [],
  );
}

function parseCriterion(item: Partial<Record<keyof Criterion, unknown>> | null): Criterion[] {
  if (typeof item?.name !== "string" || typeof item.note !== "string" || typeof item.ok !== "boolean") return [];
  const { name, note, ok, points, most } = item;
  // По клетке на балл: больше трёх в критерии не бывает.
  const counted = isCount(points) && isCount(most) && points <= most && most <= 3;
  return [{ name: name.slice(0, 60), note: note.slice(0, 100), ok, ...(counted && { points, most }) }];
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}
