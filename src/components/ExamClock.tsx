import { plural } from "@/lib/marks";
import { formatTime } from "@/lib/progress";
import styles from "./ExamClock.module.css";

/** Обратный отсчёт: цветная граница круга тает по часовой стрелке. */
export function ExamClock({ left, total }: { left: number; total: number }) {
  const share = left / total;
  const minutes = Math.ceil(left / 60);
  return (
    <div
      className={styles.clock}
      data-stage={left <= 5 * 60 ? "last" : left <= 10 * 60 ? "soon" : undefined}
      role="timer"
      aria-label={`Осталось ${plural(minutes, "минута", "минуты", "минут")}`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle className={styles.track} cx="50" cy="50" r="43" />
        {left > 0 && (
          <circle className={styles.left} cx="50" cy="50" r="43" pathLength="1" strokeDasharray={`${share} 1`} strokeDashoffset={share - 1} />
        )}
        <text x="50" y="51">{formatTime(left)}</text>
      </svg>
    </div>
  );
}
