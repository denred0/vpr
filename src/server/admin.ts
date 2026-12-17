import "server-only";
import { notFound } from "next/navigation";
import type { SubjectId } from "@/data/catalog";
import { countVariants, rightShare } from "@/lib/stats";
import { isAdminLogin } from "./accounts";
import { listAttempts } from "./attempts";
import { db } from "./db";
import { currentStudent } from "./student";

/** Остальным отвечаем так, будто такой страницы нет. */
export async function requireAdmin() {
  if (!(await currentStudent())?.admin) notFound();
}

export type StudentInfo = { id: string; login: string; admin: boolean; registeredAt: string };

export type StudentRow = StudentInfo & {
  lastAt?: string;
  attempts: number;
  started: number;
  /** Доля верных ответов, если что-то решено. */
  right?: number;
  subjects: { id: SubjectId; variants: number }[];
};

const infoOf = (row: Record<string, unknown>): StudentInfo => ({
  id: String(row.id),
  login: String(row.login),
  admin: isAdminLogin(String(row.login)),
  registeredAt: String(row.registered_at),
});

/** Все, кто зарегистрировался, сначала новые. */
export function listStudents(): StudentRow[] {
  return db()
    .prepare(
      `SELECT id, login, registered_at, (SELECT COUNT(*) FROM drafts WHERE student_id = students.id) AS started
       FROM students WHERE login_key IS NOT NULL ORDER BY registered_at DESC`,
    )
    .all()
    .map((row) => {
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
    });
}

export function findStudentInfo(id: string): StudentInfo | undefined {
  const row = db().prepare("SELECT id, login, registered_at FROM students WHERE id = ? AND login_key IS NOT NULL").get(id);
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
