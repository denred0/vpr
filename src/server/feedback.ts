import "server-only";
import { findSubject, grades } from "@/data/catalog";
import { findVariant } from "@/data/variants";
import type { FeedbackError } from "@/lib/feedback";
import { db } from "./db";

/** Защита от потока мусора: обычному сайту столько отзывов за день не нужно. */
const DAILY_LIMIT = 200;
const DAY = 24 * 60 * 60 * 1000;

export type Feedback = { id: number; createdAt: string; text: string; place?: string; student?: { id: string; login: string }; done: boolean };

/**
 * «4-russkiy-3-5» → «Русский язык, 4 класс, вариант 3, задание 5». Без задания форму просто открыли из варианта.
 * В первых отзывах класс не записан, тогда был только четвёртый. undefined — такого места нет.
 */
function placeName(place: unknown): string | undefined {
  const [, grade = "4", subject, number, label] = (typeof place === "string" && place.match(/^(?:(\d+)-)?(.+?)-(\d+)(?:-([\d.]+))?$/)) || [];
  const known = grades.some((item) => item.ready && String(item.number) === grade);
  const variant = known && subject && findVariant(subject, Number(number));
  if (!variant) return;
  const name = `${findSubject(subject)?.name}, ${grade} класс, вариант ${number}`;
  if (!label) return `Открыто из: ${name}`;
  return variant.tasks.some((task) => task.label === label) ? `${name}, задание ${label}` : undefined;
}

/** undefined — сохранили. */
export function addFeedback(text: string, place: unknown, student?: string): FeedbackError | undefined {
  const now = Date.now();
  const { count } = db().prepare("SELECT COUNT(*) AS count FROM feedback WHERE created_at > ?").get(new Date(now - DAY).toISOString()) as { count: number };
  if (count >= DAILY_LIMIT) return { message: "Сегодня отзывов уже очень много. Попробуй завтра." };
  db()
    .prepare("INSERT INTO feedback (created_at, text, place, student_id) VALUES (?, ?, ?, ?)")
    .run(new Date(now).toISOString(), text, placeName(place) ? String(place) : null, student ?? null);
}

/** Сначала новые. */
export function listFeedback(): Feedback[] {
  return db()
    .prepare("SELECT feedback.id, feedback.created_at, text, place, done_at, student_id, login FROM feedback LEFT JOIN students ON students.id = student_id ORDER BY feedback.id DESC")
    .all()
    .map((row) => ({
      id: Number(row.id),
      createdAt: String(row.created_at),
      text: String(row.text),
      place: placeName(row.place),
      student: row.login === null ? undefined : { id: String(row.student_id), login: String(row.login) },
      done: row.done_at !== null,
    }));
}

export function countNewFeedback(): number {
  return Number(db().prepare("SELECT COUNT(*) AS count FROM feedback WHERE done_at IS NULL").get()?.count);
}

/** false — такого отзыва нет. */
export function markFeedback(id: number, done: boolean): boolean {
  return db().prepare("UPDATE feedback SET done_at = ? WHERE id = ?").run(done ? new Date().toISOString() : null, id).changes > 0;
}
