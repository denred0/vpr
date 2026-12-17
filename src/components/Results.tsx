"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { findSubject, type SubjectId } from "@/data/catalog";
import { findVariant } from "@/data/variants";
import type { Attempt } from "@/lib/progress";
import { hasAnswers, subjectsOf } from "@/lib/stats";
import { AllSubjects, dayOf, OPENED, SubjectStats } from "./StatsView";
import { VariantResult, type Back } from "./VariantResult";
import styles from "./Cabinet.module.css";

type Props = {
  attempts: Attempt[];
  /** Куда вернуться из открытой попытки. */
  back: Back;
  /** Результаты смотрит сам ученик: ему предложим решить вариант ещё раз. */
  own: boolean;
  /** Верх страницы. */
  children: React.ReactNode;
};

/** Статистика по попыткам. Одна и та же у ученика в «Моих результатах» и у админа. */
export function Results({ attempts, back, own, children }: Props) {
  const [chosen, setChosen] = useState<SubjectId | "all">("all");
  const openedAt = useSearchParams().get(OPENED);
  const opened = attempts.find((attempt) => attempt.finishedAt === openedAt && hasAnswers(attempt));
  const subjects = subjectsOf(attempts);
  // Пока предмет один, общая страница только повторяла бы его.
  const subject = subjects.length === 1 ? subjects[0] : subjects.find((id) => id === chosen);

  if (opened) return <PastAttempt key={opened.finishedAt} attempt={opened} back={back} own={own} />;

  return (
    <div className={`wrap ${styles.page}`}>
      {children}

      {subjects.length > 1 && (
        <div className={styles.tabs} role="group" aria-label="Предмет">
          {(["all", ...subjects] as const).map((id) => (
            <button key={id} type="button" aria-pressed={id === (subject ?? "all")} onClick={() => setChosen(id)}>
              {id === "all" ? "Все предметы" : findSubject(id)?.name}
            </button>
          ))}
        </div>
      )}

      {attempts.length > 0 && (
        <div key={`${attempts[0].finishedAt}/${subject}`} className={styles.stats}>
          {subject ? (
            <SubjectStats subject={subject} attempts={attempts.filter((attempt) => attempt.subject === subject)} />
          ) : (
            <AllSubjects attempts={attempts} onOpen={setChosen} />
          )}
        </div>
      )}
    </div>
  );
}

function PastAttempt({ attempt, back, own }: { attempt: Attempt; back: Back; own: boolean }) {
  const variant = findVariant(attempt.subject, attempt.variant);
  if (!variant) return null;
  const textsOf = (field: "answer" | "solution") =>
    Object.fromEntries(variant.tasks.map((task, index) => [task.id, attempt.results[index]?.[field] ?? ""]));
  return (
    <VariantResult
      variant={variant}
      mode={attempt.mode}
      answers={textsOf("answer")}
      solutions={textsOf("solution")}
      reviews={Object.fromEntries(variant.tasks.flatMap((task, index) => {
        const review = attempt.results[index]?.review;
        return review ? [[task.id, review]] : [];
      }))}
      seconds={attempt.seconds}
      subjectHref={`/klass/4/${attempt.subject}`}
      past={{ day: dayOf(attempt), back, own }}
    />
  );
}
