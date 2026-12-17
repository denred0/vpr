import { toneOf } from "@/lib/marks";
import type { Attempt } from "@/lib/progress";
import { markFor, pointsOf, rightShare } from "@/lib/stats";
import { PencilRing } from "./icons";
import styles from "./MarkRing.module.css";

/** Оценка за попытку, обведённая карандашом. Без шкалы оценок в круге процент того же цвета. Размер задаёт --ring. */
export function MarkRing({ attempt }: { attempt: Attempt }) {
  const mark = markFor(attempt, pointsOf(attempt));
  const share = rightShare([attempt]);
  return (
    <span className={styles.mark} data-size={mark ? undefined : "percent"} data-mark={mark ?? toneOf(share)}>
      <PencilRing />
      {mark && <span className={styles.hidden}>Оценка </span>}
      {mark ?? `${share}%`}
    </span>
  );
}
