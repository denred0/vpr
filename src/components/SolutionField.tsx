import { useRef } from "react";
import { flushSync } from "react-dom";
import { maxPoints, pointsWithoutSolution, type Task } from "@/data/variants";
import { plural } from "@/lib/marks";
import { checkSolution, pointsFor } from "@/lib/solution";
import styles from "./SolutionField.module.css";

/** На телефоне знаки действий спрятаны в отдельную раскладку, поэтому выносим их кнопками. */
const keys = [
  { sign: "+", name: "плюс" },
  { sign: "−", name: "минус" },
  { sign: "·", name: "умножить" },
  { sign: ":", name: "разделить" },
  { sign: "=", name: "равно" },
];

/** Числа в примере ни с одним заданием не связаны. */
const placeholder = "Запиши решение по действиям\nПример: 1) 12 + 8 = 20\n2) 50 − 20 = 30";

type FieldProps = { task: Task; value: string; locked: boolean; onChange: (value: string) => void };

/** Клетчатое поле «Решение», как в бланке ВПР. */
export function SolutionField({ task, value, locked, onChange }: FieldProps) {
  const field = useRef<HTMLTextAreaElement>(null);

  function insert(sign: string) {
    const { selectionStart, selectionEnd } = field.current!;
    const before = value.slice(0, selectionStart).trimEnd();
    const after = value.slice(selectionEnd).trimStart();
    flushSync(() => onChange(`${before} ${sign} ${after}`));
    const caret = before.length + sign.length + 2;
    field.current!.focus();
    field.current!.setSelectionRange(caret, caret);
  }

  return (
    <div className={styles.block} data-locked={locked}>
      <div className={styles.head}>
        <PaperIcon />
        <label htmlFor="solution">Решение</label>
      </div>
      <textarea
        id="solution"
        ref={field}
        className={styles.field}
        rows={3}
        placeholder={placeholder}
        maxLength={600}
        autoComplete="off"
        spellCheck={false}
        aria-describedby={locked ? undefined : "solution-hint"}
        value={value}
        readOnly={locked}
        onChange={(event) => onChange(event.target.value)}
      />
      {!locked && (
        <div className={styles.keys} role="group" aria-label="Вставить знак">
          {keys.map(({ sign, name }) => (
            // Фокус остаётся в поле, чтобы на телефоне не пряталась клавиатура.
            <button key={sign} type="button" aria-label={name} onPointerDown={(event) => event.preventDefault()} onClick={() => insert(sign)}>
              {sign}
            </button>
          ))}
        </div>
      )}
      {!locked && (
        <p id="solution-hint" className={styles.hint}>
          За ответ без решения на ВПР ставят <strong>{pointsWithoutSolution(task) === 0 ? "0 баллов" : "1 балл из 2"}</strong>
        </p>
      )}
    </div>
  );
}

/** Листок с решением и карандаш. */
function PaperIcon() {
  return (
    <svg className={styles.paper} viewBox="0 0 44 44" aria-hidden="true">
      <g stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="M6 4h20l7 7v29H6z" fill="#fff" />
        <path d="M26 4v7h7M12 17h14M12 24h10M12 31h6" fill="none" />
        <path d="M22 36l2-7 13-13 5 5-13 13z" fill="var(--mustard)" />
        <path d="M34 19l5 5" fill="none" />
      </g>
    </svg>
  );
}

type VerdictProps = { task: Task; answer: string; solution: string };

/** Что сайт понял про решение и сколько за него баллов. */
export function SolutionVerdict({ task, answer, solution }: VerdictProps) {
  const { status, message, mistakes } = checkSolution(task, solution, answer);
  const { points, assumed } = pointsFor(task, answer, solution);
  const bare = pointsWithoutSolution(task);
  return (
    <div className={styles.verdict} data-status={status}>
      <p>
        <strong>{assumed ? "Решение не проверено." : `${plural(points, "балл", "балла", "баллов")} из ${maxPoints(task)}.`}</strong> {message}
      </p>
      {mistakes.length > 0 && (
        <ul>
          {mistakes.map(({ text, right }, index) => (
            <li key={index}>
              <span className={styles.mistake}>{text}</span>
              {right !== undefined && <strong>Должно получиться {right}</strong>}
            </li>
          ))}
        </ul>
      )}
      {assumed && (
        <p>
          {status === "empty" ? "Если оно есть на листочке, сравни его с нашим." : "Сравни своё решение с нашим."} Верное решение даст {plural(maxPoints(task), "балл", "балла", "баллов")}, а ответ без решения {plural(bare, "балл", "балла", "баллов")}.
        </p>
      )}
    </div>
  );
}
