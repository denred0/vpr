"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { findSubject } from "@/data/catalog";
import { findVariant } from "@/data/variants";
import { formatDay } from "@/lib/dates";
import { isDone, useInBrowser, type SavedDraft } from "@/lib/drafts";
import { plural } from "@/lib/marks";
import type { Attempt } from "@/lib/progress";
import type { StudentInfo } from "@/server/admin";
import { Results } from "./Results";
import cabinet from "./Cabinet.module.css";
import dialogs from "./LeaveGuard.module.css";
import styles from "./AdminStudent.module.css";

type Props = { student: StudentInfo; attempts: Attempt[]; drafts: SavedDraft[] };

/** Один ученик глазами админа: та же статистика, что видит он сам, и сброс прогресса. */
export function AdminStudent({ student, attempts, drafts }: Props) {
  // Даты на графиках считаются по часам браузера, сервер мог бы назвать другой день.
  const inBrowser = useInBrowser();
  if (!inBrowser) return null;
  return (
    <Results attempts={attempts} back={{ href: `/admin/${student.id}`, label: student.login }} own={false}>
      <div className={cabinet.head}>
        <div className={styles.name}>
          <Link href={student.guest ? "/admin/gosti" : "/admin"}>{student.guest ? "Все гости" : "Все ученики"}</Link>
          <h1>{student.login}</h1>
          <p>{student.guest ? "Без регистрации" : <>{student.admin && "Админ. "}Регистрация {formatDay(student.registeredAt)}</>}</p>
        </div>
        {attempts.length + drafts.length > 0 && <Reset student={student} attempts={attempts.length} drafts={drafts.length} />}
      </div>
      {attempts.length === 0 && <p>Решённых вариантов пока нет.</p>}
      {drafts.length > 0 && (
        <section>
          <h2 className={styles.title}>Начатые варианты</h2>
          <ul className={styles.drafts}>
            {drafts.map((saved) => <li key={`${saved.subject}/${saved.variant}/${saved.mode}`}>{describe(saved)}</li>)}
          </ul>
        </section>
      )}
    </Results>
  );
}

function describe({ subject, variant: number, mode, draft }: SavedDraft): string {
  const tasks = findVariant(subject, number)?.tasks ?? [];
  const done = tasks.filter((task) => isDone(task, mode, draft)).length;
  return `${findSubject(subject)?.name}, вариант ${number}, ${mode === "exam" ? "пробная работа" : "тренировка"}: сделано ${done} из ${tasks.length}`;
}

function Reset({ student, attempts, drafts }: { student: StudentInfo; attempts: number; drafts: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<"sending" | "failed">();

  async function reset() {
    setState("sending");
    const done = await fetch(`/api/admin/students/${student.id}/progress`, { method: "DELETE" }).then((response) => response.ok, () => false);
    if (done) location.reload();
    else setState("failed");
  }

  const lost = [
    attempts > 0 && plural(attempts, "решённый вариант", "решённых варианта", "решённых вариантов"),
    drafts > 0 && plural(drafts, "начатый", "начатых", "начатых"),
  ].filter(Boolean).join(" и ");
  return (
    <>
      <button type="button" className={`button ${styles.danger}`} onClick={() => dialog.current?.showModal()}>Сбросить прогресс</button>
      <dialog ref={dialog} className={dialogs.dialog} aria-labelledby="reset-title" aria-describedby="reset-text">
        <h2 id="reset-title">Точно сбросить прогресс?</h2>
        <p id="reset-text" className={styles.lost}>{student.guest ? `У гостя сотрётся ${lost}. Вернуть их будет нельзя.` : `У ученика «${student.login}» сотрётся ${lost}. Вернуть их будет нельзя. Логин и пароль останутся.`}</p>
        {state === "failed" && <p className={styles.error} role="alert">Не получилось сбросить. Попробуй ещё раз.</p>}
        <div className={dialogs.actions}>
          <button type="button" className="button primary" autoFocus onClick={() => dialog.current?.close()}>Отмена</button>
          <button type="button" className={`button ${styles.danger}`} disabled={state === "sending"} onClick={() => void reset()}>Сбросить</button>
        </div>
      </dialog>
    </>
  );
}
