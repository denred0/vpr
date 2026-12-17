import "server-only";
import { notFound } from "next/navigation";
import type { SubjectId } from "@/data/catalog";
import { formatMoment } from "@/lib/dates";
import { countVariants, rightShare } from "@/lib/stats";
import { isAdminLogin } from "./accounts";
import { listAttempts } from "./attempts";
import { db } from "./db";
import { currentStudent } from "./student";

/** Остальным отвечаем так, будто такой страницы нет. */
export async function requireAdmin() {
  if (!(await currentStudent())?.admin) notFound();
}

/** У гостя вместо логина время первого захода, оно же стоит датой регистрации. */
export type StudentInfo = { id: string; login: string; admin: boolean; guest: boolean; registeredAt: string };

export type StudentRow = StudentInfo & {
  lastAt?: string;
  attempts: number;
  started: number;
  /** Доля верных ответов, если что-то решено. */
  right?: number;
  subjects: { id: SubjectId; variants: number }[];
};

function infoOf(row: Record<string, unknown>): StudentInfo {
  const id = String(row.id);
  if (row.login === null) return { id, login: `Гость, ${formatMoment(String(row.created_at))}`, admin: false, guest: true, registeredAt: String(row.created_at) };
  return { id, login: String(row.login), admin: isAdminLogin(String(row.login)), guest: false, registeredAt: String(row.registered_at) };
}

function rowOf(row: Record<string, unknown>): StudentRow {
  const info = infoOf(row);
  const attempts = listAttempts(info.id);
  const subjects = [...new Set(attempts.map(({ subject }) => subject))];
  return {
    ...info,
    lastAt: attempts.at(-1)?.finishedAt,
    attempts: attempts.length,
    started: Number(row.started),
    right: attempts.length > 0 ? rightShare(attempts) : undefined,
    subjects: subjects.map((id) => ({ id, variants: countVariants(attempts.filter(({ subject }) => subject === id)) })),
  };
}

/** Все, кто зарегистрировался, сначала новые. */
export function listStudents(): StudentRow[] {
  return db()
    .prepare(
      `SELECT id, login, registered_at, (SELECT COUNT(*) FROM drafts WHERE student_id = students.id) AS started
       FROM students WHERE login_key IS NOT NULL ORDER BY registered_at DESC`,
    )
    .all()
    .map(rowOf);
}

const SHOWN_GUESTS = 200;

/** Гости, которые закончили хотя бы один вариант. Считаем всех, в списке последние. */
export function listGuests(): { count: number; attempts: number; latest: StudentRow[] } {
  const total = db().prepare("SELECT COUNT(DISTINCT student_id) AS count, COUNT(*) AS attempts FROM attempts JOIN students ON students.id = student_id WHERE login_key IS NULL").get();
  const latest = db()
    .prepare(
      `SELECT students.id, login, created_at, 0 AS started FROM students JOIN attempts ON student_id = students.id
       WHERE login_key IS NULL GROUP BY students.id ORDER BY MAX(finished_at) DESC LIMIT ?`,
    )
    .all(SHOWN_GUESTS)
    .map(rowOf);
  return { count: Number(total?.count), attempts: Number(total?.attempts), latest };
}

export function findStudentInfo(id: string): StudentInfo | undefined {
  const row = db().prepare("SELECT id, login, registered_at, created_at FROM students WHERE id = ?").get(id);
  return row && infoOf(row);
}

/** Стирает решённые и начатые варианты. Логин и пароль остаются. */
export function resetProgress(id: string) {
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare("DELETE FROM attempts WHERE student_id = ?").run(id);
    database.prepare("DELETE FROM drafts WHERE student_id = ?").run(id);
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
