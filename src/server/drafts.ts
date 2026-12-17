import "server-only";
import { findVariant } from "@/data/variants";
import type { Draft, DraftChange, SavedDraft } from "@/lib/drafts";
import { db } from "./db";

/** Самый длинный вариант занимает около 10 КБ. */
const LONGEST_DRAFT = 100_000;
const MOST_VERSIONS = 50;

export function listDrafts(student: string): SavedDraft[] {
  return db()
    .prepare("SELECT subject, variant, mode, draft, version FROM drafts WHERE student_id = ?")
    .all(student)
    .map((row) => ({ ...row, draft: JSON.parse(row.draft as string) as Draft }) as SavedDraft);
}

/**
 * false — вариант уже продолжили в другом месте, и затирать его нельзя.
 * known — версии, которые видел браузер. Пустая строка значит, что черновика ещё не было.
 */
export function changeDraft(student: string, { subject, variant, mode, known, version, draft }: DraftChange): boolean {
  const place = [student, subject, variant, mode] as const;
  if (!draft) {
    deleteDraft(student, { subject, variant, mode }, known);
    return true;
  }
  const text = JSON.stringify(draft);
  const { changes } = db()
    .prepare(
      `UPDATE drafts SET draft = ?, version = ?
       WHERE student_id = ? AND subject = ? AND variant = ? AND mode = ? AND version IN (SELECT value FROM json_each(?))`,
    )
    .run(text, version, ...place, JSON.stringify(known));
  if (changes) return true;
  if (!known.includes("")) return false;
  return Boolean(
    db()
      .prepare("INSERT INTO drafts (student_id, subject, variant, mode, draft, version) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING")
      .run(...place, text, version).changes,
  );
}

export function deleteDraft(student: string, { subject, variant, mode }: Pick<DraftChange, "subject" | "variant" | "mode">, known: string[]) {
  db()
    .prepare("DELETE FROM drafts WHERE student_id = ? AND subject = ? AND variant = ? AND mode = ? AND version IN (SELECT value FROM json_each(?))")
    .run(student, subject, variant, mode, JSON.stringify(known));
}

export function parseChange(body: unknown): DraftChange | undefined {
  if (typeof body !== "object" || body === null) return;
  const { subject, variant: number, mode, known, version, draft } = body as Record<string, unknown>;
  const variant = typeof subject === "string" && typeof number === "number" ? findVariant(subject, number) : undefined;
  if (!variant || (mode !== "practice" && mode !== "exam") || typeof version !== "string" || !/^[\w-]{1,64}$/.test(version)) return;
  if (draft !== null && (typeof draft !== "object" || Array.isArray(draft) || JSON.stringify(draft).length > LONGEST_DRAFT)) return;
  return { subject: variant.subject, variant: variant.number, mode, known: parseVersions(known), version, draft: draft as Draft | null };
}

export function parseVersions(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(-MOST_VERSIONS) : [];
}
